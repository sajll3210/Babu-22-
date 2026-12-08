import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { adminDb } from './firebase-admin.ts';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

export interface FirestorePendingDepositInput {
  requestId: string;
  userId: string;
  name: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  senderNumber: string;
  transactionId: string;
  screenshotUrl: string;
  approveTokenHash: string;
  rejectTokenHash: string;
  tokenExpiresAt: Date;
}

/**
 * Attempts to upload a payment screenshot to the configured Firebase Storage bucket
 * via Admin SDK. Returns a URL when bucket access succeeds, or null if local fallback should be used.
 */
export async function uploadScreenshotBufferToStorage(params: {
  buffer: Buffer;
  contentType: string;
  userId: string;
  fileName: string;
}): Promise<string | null> {
  try {
    const bucket = getStorage().bucket(firebaseConfig.storageBucket);
    const safeUid = params.userId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const objectPath = `deposit-screenshots/${safeUid}/${params.fileName}`;
    const file = bucket.file(objectPath);

    await file.save(params.buffer, {
      contentType: params.contentType,
      resumable: false,
      metadata: {
        cacheControl: 'public, max-age=31536000',
      },
    });

    const [signedUrl] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 1000 * 60 * 60 * 24 * 365,
    });
    return signedUrl;
  } catch (err) {
    console.warn(
      '[Firebase Storage Admin] Falling back to server upload path:',
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

/**
 * Mirrors pending deposit, hashed approval/rejection tokens, and reserved TrxID to Cloud Firestore.
 */
export async function syncPendingDepositToFirestore(
  input: FirestorePendingDepositInput
): Promise<{ synced: boolean; duplicate?: boolean; reason?: string }> {
  try {
    const cleanTrx = input.transactionId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const expiresTs = Timestamp.fromDate(input.tokenExpiresAt);

    await adminDb.runTransaction(async (tx) => {
      const reservedRef = adminDb.collection('reserved_trx_ids').doc(cleanTrx);
      const reservedSnap = await tx.get(reservedRef);

      if (reservedSnap.exists) {
        throw new Error('DUPLICATE_TRX_ID');
      }

      const userRef = adminDb.collection('users').doc(input.userId);
      const userSnap = await tx.get(userRef);

      if (!userSnap.exists) {
        tx.set(userRef, {
          uid: input.userId,
          name: input.name,
          username: input.name,
          email: input.userEmail,
          balance: 0,
          bonusBalance: 0,
          reservedBalance: 0,
          vipPoints: 0,
          role: 'user',
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(reservedRef, {
        trxId: cleanTrx,
        userId: input.userId,
        depositId: input.requestId,
        credited: false,
        reservedAt: FieldValue.serverTimestamp(),
      });

      const depositRef = adminDb.collection('depositRequests').doc(input.requestId);
      tx.set(depositRef, {
        requestId: input.requestId,
        id: input.requestId,
        userId: input.userId,
        username: input.name,
        userEmail: input.userEmail,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        method: input.paymentMethod,
        senderNumber: input.senderNumber,
        transactionId: cleanTrx,
        trxId: cleanTrx,
        screenshotUrl: input.screenshotUrl,
        approveTokenHash: input.approveTokenHash,
        rejectTokenHash: input.rejectTokenHash,
        tokenExpiresAt: expiresTs,
        tokenUsed: false,
        tokenUsedAt: null,
        status: 'pending',
        createdAt: FieldValue.serverTimestamp(),
        reviewedAt: null,
      });

      // Also persist hashed single-use token index in server-only depositApprovalTokens
      tx.set(adminDb.collection('depositApprovalTokens').doc(input.approveTokenHash), {
        tokenHash: input.approveTokenHash,
        depositId: input.requestId,
        action: 'approve',
        expiresAt: expiresTs,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });
      tx.set(adminDb.collection('depositApprovalTokens').doc(input.rejectTokenHash), {
        tokenHash: input.rejectTokenHash,
        depositId: input.requestId,
        action: 'reject',
        expiresAt: expiresTs,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    if (err?.message === 'DUPLICATE_TRX_ID') {
      return { synced: false, duplicate: true, reason: 'DUPLICATE_TRX_ID' };
    }
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}

export async function syncApprovedDepositToFirestore(params: {
  requestId: string;
  userId: string;
  userEmail: string;
  name: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  adminUid: string;
  adminEmail: string;
}): Promise<{ synced: boolean; reason?: string }> {
  try {
    const cleanTrx = params.transactionId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    await adminDb.runTransaction(async (tx) => {
      const depRef = adminDb.collection('depositRequests').doc(params.requestId);
      const depSnap = await tx.get(depRef);

      if (depSnap.exists && depSnap.data()?.status !== 'pending') {
        throw new Error('ALREADY_PROCESSED');
      }

      const reservedRef = adminDb.collection('reserved_trx_ids').doc(cleanTrx);
      const reservedSnap = await tx.get(reservedRef);
      if (reservedSnap.exists && reservedSnap.data()?.credited === true) {
        throw new Error('TRX_ALREADY_CREDITED');
      }

      const userRef = adminDb.collection('users').doc(params.userId);
      const userSnap = await tx.get(userRef);
      const currentBal = userSnap.exists ? Number(userSnap.data()?.balance || 0) : 0;
      const currentPts = userSnap.exists ? Number(userSnap.data()?.vipPoints || 0) : 0;
      const vipEarned = Math.max(10, Math.round(params.amount / 20));

      tx.set(
        userRef,
        {
          uid: params.userId,
          name: params.name,
          username: params.name,
          email: params.userEmail,
          balance: Number((currentBal + params.amount).toFixed(2)),
          vipPoints: currentPts + vipEarned,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      const depData = depSnap.exists ? depSnap.data() : null;
      if (depData?.approveTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(depData.approveTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }
      if (depData?.rejectTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(depData.rejectTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }

      tx.set(
        depRef,
        {
          requestId: params.requestId,
          userId: params.userId,
          amount: params.amount,
          paymentMethod: params.paymentMethod,
          transactionId: cleanTrx,
          status: 'approved',
          tokenUsed: true,
          tokenUsedAt: FieldValue.serverTimestamp(),
          reviewedAt: FieldValue.serverTimestamp(),
          reviewedBy: 'Verified Admin',
          reviewedByUid: params.adminUid,
        },
        { merge: true }
      );

      tx.set(
        reservedRef,
        {
          trxId: cleanTrx,
          userId: params.userId,
          depositId: params.requestId,
          credited: true,
          approvedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      const txDocRef = adminDb.collection('transactions').doc(`tx_${params.requestId}`);
      tx.set(txDocRef, {
        transactionId: cleanTrx,
        userId: params.userId,
        amount: params.amount,
        type: 'deposit',
        paymentMethod: params.paymentMethod,
        requestId: params.requestId,
        depositId: params.requestId,
        approvedBy: 'Verified Admin',
        status: 'approved',
        createdAt: FieldValue.serverTimestamp(),
      });

      const auditRef = adminDb.collection('admin_audit_logs').doc();
      tx.set(auditRef, {
        id: auditRef.id,
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'DEPOSIT_APPROVED_EMAIL_TOKEN',
        targetId: params.requestId,
        details: `Approved BDT ${params.amount} for ${params.userId} (TrxID: ${cleanTrx})`,
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}

export async function syncRejectedDepositToFirestore(params: {
  requestId: string;
  userId: string;
  amount: number;
  transactionId: string;
  adminUid: string;
  adminEmail: string;
  rejectionReason: string;
}): Promise<{ synced: boolean; reason?: string }> {
  try {
    await adminDb.runTransaction(async (tx) => {
      const depRef = adminDb.collection('depositRequests').doc(params.requestId);
      const depSnap = await tx.get(depRef);

      if (depSnap.exists && depSnap.data()?.status !== 'pending') {
        throw new Error('ALREADY_PROCESSED');
      }

      const depData = depSnap.exists ? depSnap.data() : null;
      if (depData?.approveTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(depData.approveTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }
      if (depData?.rejectTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(depData.rejectTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }

      tx.set(
        depRef,
        {
          status: 'rejected',
          tokenUsed: true,
          tokenUsedAt: FieldValue.serverTimestamp(),
          reviewedAt: FieldValue.serverTimestamp(),
          reviewedBy: 'Verified Admin',
          reviewedByUid: params.adminUid,
          rejectionReason: params.rejectionReason,
        },
        { merge: true }
      );

      const auditRef = adminDb.collection('admin_audit_logs').doc();
      tx.set(auditRef, {
        id: auditRef.id,
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'DEPOSIT_REJECTED_EMAIL_TOKEN',
        targetId: params.requestId,
        details: `Rejected deposit BDT ${params.amount} (TrxID: ${params.transactionId}): ${params.rejectionReason}`,
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}

export async function getFirestoreDepositByRequestId(requestId: string) {
  try {
    const snap = await adminDb.collection('depositRequests').doc(requestId).get();
    if (!snap.exists) return null;
    return snap.data();
  } catch {
    return null;
  }
}

export async function syncPendingWithdrawalToFirestore(input: {
  requestId: string;
  userId: string;
  name: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  accountNumber: string;
  approveTokenHash: string;
  rejectTokenHash: string;
  tokenExpiresAt: Date;
}): Promise<{ synced: boolean; reason?: string }> {
  try {
    const expiresTs = Timestamp.fromDate(input.tokenExpiresAt);
    await adminDb.runTransaction(async (tx) => {
      const userRef = adminDb.collection('users').doc(input.userId);
      const userSnap = await tx.get(userRef);
      const currentBal = userSnap.exists ? Number(userSnap.data()?.balance || 0) : 0;
      const currentReserved = userSnap.exists ? Number(userSnap.data()?.reservedBalance || 0) : 0;

      tx.set(
        userRef,
        {
          uid: input.userId,
          name: input.name,
          username: input.name,
          email: input.userEmail,
          balance: Math.max(0, Number((currentBal - input.amount).toFixed(2))),
          reservedBalance: Number((currentReserved + input.amount).toFixed(2)),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      tx.set(adminDb.collection('withdrawal_requests').doc(input.requestId), {
        id: input.requestId,
        requestId: input.requestId,
        userId: input.userId,
        username: input.name,
        userEmail: input.userEmail,
        method: input.paymentMethod,
        amount: input.amount,
        accountNumber: input.accountNumber,
        approveTokenHash: input.approveTokenHash,
        rejectTokenHash: input.rejectTokenHash,
        tokenExpiresAt: expiresTs,
        tokenUsed: false,
        tokenUsedAt: null,
        status: 'pending',
        createdAt: FieldValue.serverTimestamp(),
      });

      tx.set(adminDb.collection('depositApprovalTokens').doc(input.approveTokenHash), {
        tokenHash: input.approveTokenHash,
        depositId: input.requestId,
        requestType: 'withdraw',
        action: 'approve',
        expiresAt: expiresTs,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      tx.set(adminDb.collection('depositApprovalTokens').doc(input.rejectTokenHash), {
        tokenHash: input.rejectTokenHash,
        depositId: input.requestId,
        requestType: 'withdraw',
        action: 'reject',
        expiresAt: expiresTs,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}

export async function syncApprovedWithdrawalToFirestore(params: {
  requestId: string;
  userId: string;
  amount: number;
  paymentMethod: string;
  accountNumber: string;
  adminUid: string;
  adminEmail: string;
}): Promise<{ synced: boolean; reason?: string }> {
  try {
    await adminDb.runTransaction(async (tx) => {
      const wthRef = adminDb.collection('withdrawal_requests').doc(params.requestId);
      const wthSnap = await tx.get(wthRef);
      const wthData = wthSnap.exists ? wthSnap.data() : null;

      if (wthData?.approveTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(wthData.approveTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }
      if (wthData?.rejectTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(wthData.rejectTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }

      const userRef = adminDb.collection('users').doc(params.userId);
      const userSnap = await tx.get(userRef);
      if (userSnap.exists) {
        const curReserved = Number(userSnap.data()?.reservedBalance || 0);
        tx.update(userRef, {
          reservedBalance: Math.max(0, Number((curReserved - params.amount).toFixed(2))),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(
        wthRef,
        {
          status: 'completed',
          tokenUsed: true,
          tokenUsedAt: FieldValue.serverTimestamp(),
          processedAt: FieldValue.serverTimestamp(),
          processedBy: 'Verified Admin',
        },
        { merge: true }
      );

      tx.set(adminDb.collection('transactions').doc(`tx_${params.requestId}`), {
        transactionId: `tx_${params.requestId}`,
        userId: params.userId,
        amount: params.amount,
        type: 'withdrawal',
        paymentMethod: params.paymentMethod,
        requestId: params.requestId,
        approvedBy: 'Verified Admin',
        status: 'completed',
        createdAt: FieldValue.serverTimestamp(),
      });

      const auditRef = adminDb.collection('admin_audit_logs').doc();
      tx.set(auditRef, {
        id: auditRef.id,
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'WITHDRAWAL_APPROVED_EMAIL_TOKEN',
        targetId: params.requestId,
        details: `Approved withdrawal BDT ${params.amount} to ${params.accountNumber}`,
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}

export async function syncRejectedWithdrawalToFirestore(params: {
  requestId: string;
  userId: string;
  amount: number;
  accountNumber: string;
  adminUid: string;
  adminEmail: string;
  rejectionReason: string;
}): Promise<{ synced: boolean; reason?: string }> {
  try {
    await adminDb.runTransaction(async (tx) => {
      const wthRef = adminDb.collection('withdrawal_requests').doc(params.requestId);
      const wthSnap = await tx.get(wthRef);
      const wthData = wthSnap.exists ? wthSnap.data() : null;

      if (wthData?.approveTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(wthData.approveTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }
      if (wthData?.rejectTokenHash) {
        tx.set(
          adminDb.collection('depositApprovalTokens').doc(wthData.rejectTokenHash),
          { used: true, usedAt: FieldValue.serverTimestamp(), usedByEmail: params.adminEmail },
          { merge: true }
        );
      }

      const userRef = adminDb.collection('users').doc(params.userId);
      const userSnap = await tx.get(userRef);
      if (userSnap.exists) {
        const curBal = Number(userSnap.data()?.balance || 0);
        const curReserved = Number(userSnap.data()?.reservedBalance || 0);
        tx.update(userRef, {
          balance: Number((curBal + params.amount).toFixed(2)),
          reservedBalance: Math.max(0, Number((curReserved - params.amount).toFixed(2))),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(
        wthRef,
        {
          status: 'rejected',
          tokenUsed: true,
          tokenUsedAt: FieldValue.serverTimestamp(),
          processedAt: FieldValue.serverTimestamp(),
          processedBy: 'Verified Admin',
          rejectionReason: params.rejectionReason,
        },
        { merge: true }
      );

      const auditRef = adminDb.collection('admin_audit_logs').doc();
      tx.set(auditRef, {
        id: auditRef.id,
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'WITHDRAWAL_REJECTED_REFUNDED_EMAIL_TOKEN',
        targetId: params.requestId,
        details: `Rejected & refunded BDT ${params.amount} (${params.accountNumber}): ${params.rejectionReason}`,
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { synced: true };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Firestore Admin SDK credentials not active in local runtime',
    };
  }
}
