import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminAuditLogs,
  depositRequests,
  users,
  walletTransactions,
} from './schema.ts';
import { constantTimeHashEqual, hashApprovalToken } from '../lib/tokens.ts';

function computeVipTier(points: number): string {
  if (points >= 5000) return 'ডায়মন্ড';
  if (points >= 2000) return 'প্লাটিনাম';
  if (points >= 750) return 'গোল্ড';
  if (points >= 200) return 'সিলভার';
  return 'ব্রোঞ্জ';
}

export interface CreatePendingDepositInput {
  requestCode?: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  senderNumber: string;
  trxId: string;
  screenshotUrl: string;
  approveTokenHash: string;
  rejectTokenHash: string;
  tokenExpiresAt: Date;
}

export interface SanitizedDepositRecord {
  id: number;
  requestCode: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  senderNumber: string;
  trxId: string;
  screenshotUrl: string;
  status: string;
  reviewedBy: string | null;
  rejectionReason: string | null;
  createdAt: Date;
  reviewedAt: Date | null;
}

function sanitizeDepositRow(
  row: typeof depositRequests.$inferSelect,
  includeAdminEmail = false
): SanitizedDepositRecord {
  return {
    id: row.id,
    requestCode: row.requestCode,
    userId: row.userId,
    userUid: row.userUid,
    userEmail: row.userEmail,
    username: row.username,
    method: row.method,
    amount: row.amount,
    senderNumber: row.senderNumber,
    trxId: row.trxId,
    screenshotUrl: row.screenshotUrl || '',
    status: row.status,
    reviewedBy: row.reviewedBy
      ? includeAdminEmail
        ? row.reviewedBy
        : 'Verified Admin'
      : null,
    rejectionReason: row.rejectionReason || null,
    createdAt: row.createdAt,
    reviewedAt: row.reviewedAt || null,
  };
}

export async function createPendingDeposit(
  input: CreatePendingDepositInput
): Promise<SanitizedDepositRecord> {
  try {
    const cleanTrx = input.trxId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const existing = await db
      .select({ id: depositRequests.id })
      .from(depositRequests)
      .where(eq(depositRequests.trxId, cleanTrx))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('DUPLICATE_TRX_ID');
    }

    const rawCode = (input.requestCode || '').trim().toUpperCase();
    const requestCode = /^DEP-\d{10,16}-[A-Z0-9]{4,8}$/.test(rawCode)
      ? rawCode
      : `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const [created] = await db
      .insert(depositRequests)
      .values({
        requestCode,
        userId: input.userId,
        userUid: input.userUid,
        userEmail: input.userEmail,
        username: input.username,
        method: input.method,
        amount: input.amount,
        senderNumber: input.senderNumber,
        trxId: cleanTrx,
        screenshotUrl: input.screenshotUrl,
        approveTokenHash: input.approveTokenHash,
        rejectTokenHash: input.rejectTokenHash,
        tokenExpiresAt: input.tokenExpiresAt,
        status: 'pending',
      })
      .returning();

    return sanitizeDepositRow(created);
  } catch (error: any) {
    if (error?.message === 'DUPLICATE_TRX_ID') {
      throw error;
    }
    if (error?.code === '23505') {
      const detail = String(error?.detail || error?.constraint || '').toLowerCase();
      if (detail.includes('request_code')) {
        throw new Error('DUPLICATE_REQUEST_ID');
      }
      throw new Error('DUPLICATE_TRX_ID');
    }
    console.error('Database query failed in createPendingDeposit:', error);
    throw new Error('Failed to submit pending deposit request.', { cause: error });
  }
}

export async function getUserDeposits(userUid: string): Promise<SanitizedDepositRecord[]> {
  try {
    const rows = await db
      .select()
      .from(depositRequests)
      .where(eq(depositRequests.userUid, userUid))
      .orderBy(desc(depositRequests.createdAt));
    return rows.map((row) => sanitizeDepositRow(row));
  } catch (error) {
    console.error('Database query failed in getUserDeposits:', error);
    throw new Error('Failed to fetch your deposit history.', { cause: error });
  }
}

export async function getUserWalletTransactions(userUid: string) {
  try {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userUid, userUid))
      .orderBy(desc(walletTransactions.createdAt));
  } catch (error) {
    console.error('Database query failed in getUserWalletTransactions:', error);
    return [];
  }
}

export async function getDepositRequestByIdOrCode(
  idOrCode: string
): Promise<SanitizedDepositRecord | null> {
  try {
    const clean = idOrCode.trim();
    if (/^\d+$/.test(clean)) {
      const rows = await db
        .select()
        .from(depositRequests)
        .where(eq(depositRequests.id, Number(clean)))
        .limit(1);
      if (rows[0]) return sanitizeDepositRow(rows[0]);
    }
    const byCode = await db
      .select()
      .from(depositRequests)
      .where(eq(depositRequests.requestCode, clean))
      .limit(1);
    return byCode[0] ? sanitizeDepositRow(byCode[0]) : null;
  } catch (error) {
    console.error('Database query failed in getDepositRequestByIdOrCode:', error);
    throw new Error('Failed to fetch deposit request details.', { cause: error });
  }
}

export type TokenCheckStatus =
  | 'valid'
  | 'not_found'
  | 'invalid_token'
  | 'expired'
  | 'used'
  | 'already_processed';

export async function verifyEmailReviewLink(params: {
  requestId: string;
  rawToken: string;
  action: 'approve' | 'reject';
}): Promise<{
  status: TokenCheckStatus;
  deposit: SanitizedDepositRecord | null;
  expiresAt?: string | null;
}> {
  const cleanId = params.requestId.trim();
  if (!cleanId || !params.rawToken.trim()) {
    return { status: 'invalid_token', deposit: null };
  }

  const rows = await db
    .select()
    .from(depositRequests)
    .where(eq(depositRequests.requestCode, cleanId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return { status: 'not_found', deposit: null };
  }

  const candidateHash = hashApprovalToken(params.rawToken);
  const expectedHash =
    params.action === 'approve' ? row.approveTokenHash : row.rejectTokenHash;

  // Reject immediately if token does not match the hashed token for this exact action
  if (!constantTimeHashEqual(expectedHash, candidateHash)) {
    return { status: 'invalid_token', deposit: null };
  }

  const sanitized = sanitizeDepositRow(row);

  if (row.tokenUsedAt !== null) {
    return {
      status: 'used',
      deposit: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  if (row.status !== 'pending') {
    return {
      status: 'already_processed',
      deposit: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  if (!row.tokenExpiresAt || row.tokenExpiresAt.getTime() <= Date.now()) {
    return {
      status: 'expired',
      deposit: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  return {
    status: 'valid',
    deposit: sanitized,
    expiresAt: row.tokenExpiresAt.toISOString(),
  };
}

export async function confirmDepositWithEmailToken(params: {
  requestId: string;
  rawToken: string;
  action: 'approve' | 'reject';
  adminUid: string;
  adminEmail: string;
  rejectionReason?: string;
}) {
  const cleanId = params.requestId.trim();
  const candidateHash = hashApprovalToken(params.rawToken);

  return await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(depositRequests)
      .where(eq(depositRequests.requestCode, cleanId))
      .limit(1);

    if (!existing) {
      throw new Error('DEPOSIT_NOT_FOUND');
    }

    const expectedHash =
      params.action === 'approve' ? existing.approveTokenHash : existing.rejectTokenHash;

    if (!constantTimeHashEqual(expectedHash, candidateHash)) {
      throw new Error('INVALID_TOKEN');
    }

    if (existing.tokenUsedAt !== null) {
      throw new Error('TOKEN_ALREADY_USED');
    }

    if (existing.status !== 'pending') {
      throw new Error('ALREADY_PROCESSED');
    }

    if (!existing.tokenExpiresAt || existing.tokenExpiresAt.getTime() <= Date.now()) {
      throw new Error('TOKEN_EXPIRED');
    }

    const now = new Date();

    if (params.action === 'approve') {
      // Atomically transition pending -> approved and invalidate BOTH tokens
      const [approved] = await tx
        .update(depositRequests)
        .set({
          status: 'approved',
          reviewedBy: params.adminEmail,
          reviewedAt: now,
          tokenUsedAt: now,
          approveTokenHash: null,
          rejectTokenHash: null,
        })
        .where(
          and(
            eq(depositRequests.id, existing.id),
            eq(depositRequests.status, 'pending'),
            sql`${depositRequests.tokenUsedAt} IS NULL`
          )
        )
        .returning();

      if (!approved) {
        throw new Error('ALREADY_PROCESSED');
      }

      const [userRow] = await tx
        .select()
        .from(users)
        .where(eq(users.id, approved.userId))
        .limit(1);

      if (!userRow) {
        throw new Error('USER_NOT_FOUND');
      }

      const vipPointsToAdd = Math.max(10, Math.round(approved.amount / 20));
      const nextPoints = userRow.vipPoints + vipPointsToAdd;
      const nextTier = computeVipTier(nextPoints);

      const [updatedUser] = await tx
        .update(users)
        .set({
          balance: sql`${users.balance} + ${approved.amount}`,
          vipPoints: nextPoints,
          vipTier: nextTier,
          updatedAt: now,
        })
        .where(eq(users.id, approved.userId))
        .returning();

      // Record immutable wallet transaction history
      await tx
        .insert(walletTransactions)
        .values({
          transactionId: `tx_${approved.requestCode}`,
          userId: approved.userId,
          userUid: approved.userUid,
          depositId: approved.requestCode,
          amount: approved.amount,
          type: 'deposit',
          paymentMethod: approved.method,
          approvedBy: params.adminEmail,
          status: 'approved',
          createdAt: now,
        })
        .onConflictDoNothing();

      await tx.insert(adminAuditLogs).values({
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'DEPOSIT_APPROVED_EMAIL_TOKEN',
        targetRequestId: approved.id,
        targetUserUid: approved.userUid,
        amount: approved.amount,
        details: `Email-token approved ${approved.method} TrxID ${approved.trxId} (+BDT ${approved.amount}) for ${approved.username} (${approved.requestCode})`,
      });

      return {
        action: 'approve' as const,
        deposit: sanitizeDepositRow(approved),
        user: updatedUser,
      };
    }

    // Rejection flow: do NOT alter wallet balance, invalidate BOTH tokens
    const reason = (
      params.rejectionReason?.trim() || 'Transaction could not be verified by admin'
    ).slice(0, 200);

    const [rejected] = await tx
      .update(depositRequests)
      .set({
        status: 'rejected',
        reviewedBy: params.adminEmail,
        rejectionReason: reason,
        reviewedAt: now,
        tokenUsedAt: now,
        approveTokenHash: null,
        rejectTokenHash: null,
      })
      .where(
        and(
          eq(depositRequests.id, existing.id),
          eq(depositRequests.status, 'pending'),
          sql`${depositRequests.tokenUsedAt} IS NULL`
        )
      )
      .returning();

    if (!rejected) {
      throw new Error('ALREADY_PROCESSED');
    }

    await tx.insert(adminAuditLogs).values({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'DEPOSIT_REJECTED_EMAIL_TOKEN',
      targetRequestId: rejected.id,
      targetUserUid: rejected.userUid,
      amount: rejected.amount,
      details: `Email-token rejected ${rejected.method} TrxID ${rejected.trxId} (BDT ${rejected.amount}): ${reason}`,
    });

    return {
      action: 'reject' as const,
      deposit: sanitizeDepositRow(rejected),
      user: null,
    };
  });
}

export async function listAllDepositsForAdmin(params?: {
  status?: string;
  search?: string;
}): Promise<SanitizedDepositRecord[]> {
  try {
    const rows = await db
      .select()
      .from(depositRequests)
      .orderBy(desc(depositRequests.createdAt))
      .limit(300);

    const statusFilter = (params?.status || '').trim().toLowerCase();
    const search = (params?.search || '').trim().toLowerCase();

    return rows
      .filter((r) => {
        if (statusFilter && statusFilter !== 'all' && r.status.toLowerCase() !== statusFilter) {
          return false;
        }
        if (search) {
          const hay = `${r.requestCode} ${r.username} ${r.trxId} ${r.senderNumber} ${r.method} ${r.userUid}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .map((row) => sanitizeDepositRow(row, false));
  } catch (error) {
    console.error('Database query failed in listAllDepositsForAdmin:', error);
    return [];
  }
}

export async function processDepositDecisionFromPanel(params: {
  requestCode: string;
  action: 'approve' | 'reject';
  adminUid: string;
  adminLabel: string;
  rejectionReason?: string;
}) {
  const cleanId = params.requestCode.trim();
  return await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(depositRequests)
      .where(eq(depositRequests.requestCode, cleanId))
      .limit(1);

    if (!existing) {
      throw new Error('DEPOSIT_NOT_FOUND');
    }
    if (existing.status !== 'pending') {
      throw new Error('ALREADY_PROCESSED');
    }

    const now = new Date();

    if (params.action === 'approve') {
      const [approved] = await tx
        .update(depositRequests)
        .set({
          status: 'approved',
          reviewedBy: params.adminLabel,
          reviewedAt: now,
          tokenUsedAt: now,
          approveTokenHash: null,
          rejectTokenHash: null,
        })
        .where(and(eq(depositRequests.id, existing.id), eq(depositRequests.status, 'pending')))
        .returning();

      if (!approved) {
        throw new Error('ALREADY_PROCESSED');
      }

      const [userRow] = await tx
        .select()
        .from(users)
        .where(eq(users.id, approved.userId))
        .limit(1);

      if (!userRow) {
        throw new Error('USER_NOT_FOUND');
      }

      const vipPointsToAdd = Math.max(10, Math.round(approved.amount / 20));
      const nextPoints = userRow.vipPoints + vipPointsToAdd;
      const nextTier = computeVipTier(nextPoints);

      const [updatedUser] = await tx
        .update(users)
        .set({
          balance: sql`${users.balance} + ${approved.amount}`,
          vipPoints: nextPoints,
          vipTier: nextTier,
          updatedAt: now,
        })
        .where(eq(users.id, approved.userId))
        .returning();

      await tx
        .insert(walletTransactions)
        .values({
          transactionId: `tx_${approved.requestCode}`,
          userId: approved.userId,
          userUid: approved.userUid,
          depositId: approved.requestCode,
          amount: approved.amount,
          type: 'deposit',
          paymentMethod: approved.method,
          approvedBy: params.adminLabel,
          status: 'approved',
          createdAt: now,
        })
        .onConflictDoNothing();

      await tx.insert(adminAuditLogs).values({
        adminUid: params.adminUid,
        adminEmail: params.adminLabel,
        action: 'DEPOSIT_APPROVED_ADMIN_PANEL',
        targetRequestId: approved.id,
        targetUserUid: approved.userUid,
        amount: approved.amount,
        details: `Admin panel approved ${approved.method} TrxID ${approved.trxId} (+BDT ${approved.amount}) for ${approved.username} (${approved.requestCode})`,
      });

      return {
        action: 'approve' as const,
        deposit: sanitizeDepositRow(approved, false),
        user: updatedUser,
      };
    }

    const reason = (
      params.rejectionReason?.trim() || 'Transaction could not be verified by admin'
    ).slice(0, 200);

    const [rejected] = await tx
      .update(depositRequests)
      .set({
        status: 'rejected',
        reviewedBy: params.adminLabel,
        rejectionReason: reason,
        reviewedAt: now,
        tokenUsedAt: now,
        approveTokenHash: null,
        rejectTokenHash: null,
      })
      .where(and(eq(depositRequests.id, existing.id), eq(depositRequests.status, 'pending')))
      .returning();

    if (!rejected) {
      throw new Error('ALREADY_PROCESSED');
    }

    await tx.insert(adminAuditLogs).values({
      adminUid: params.adminUid,
      adminEmail: params.adminLabel,
      action: 'DEPOSIT_REJECTED_ADMIN_PANEL',
      targetRequestId: rejected.id,
      targetUserUid: rejected.userUid,
      amount: rejected.amount,
      details: `Admin panel rejected ${rejected.method} TrxID ${rejected.trxId} (BDT ${rejected.amount}): ${reason}`,
    });

    return {
      action: 'reject' as const,
      deposit: sanitizeDepositRow(rejected, false),
      user: null,
    };
  });
}
