"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitWithdrawalRequest = exports.confirmDepositEmailDecision = exports.verifyDepositEmailLink = exports.onDepositRequestCreated = exports.submitDepositRequest = void 0;
const functions = require("firebase-functions");
const firestore_1 = require("firebase-functions/v2/firestore");
const params_1 = require("firebase-functions/params");
const admin = require("firebase-admin");
const firestore_2 = require("firebase-admin/firestore");
const resend_1 = require("resend");
const crypto = require("crypto");
const app = !admin.apps.length ? admin.initializeApp() : admin.app();
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || 'ai-studio-babu22-72a404e1-1a73-4d34-b567-358092ff4f67';
const db = (0, firestore_2.getFirestore)(app, DATABASE_ID);
const RESEND_API_KEY_SECRET = (0, params_1.defineSecret)('RESEND_API_KEY');
const DEFAULT_ADMIN_EMAIL = ['khanmd1056', 'gmail.com'].join('@');
const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
function getAdminWhitelist() {
    const combined = [process.env.ADMIN_EMAIL || '', process.env.ADMIN_EMAILS || '']
        .join(',')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.length > 3 && e.includes('@') && !e.includes('your_admin_email'));
    if (combined.length === 0) {
        return [DEFAULT_ADMIN_EMAIL];
    }
    return Array.from(new Set(combined));
}
function getPrimaryAdminEmail() {
    const whitelist = getAdminWhitelist();
    return whitelist[0] || DEFAULT_ADMIN_EMAIL;
}
function assertWhitelistedAdmin(context) {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Google Sign-In required');
    }
    const email = String(context.auth.token.email || '').trim().toLowerCase();
    const emailVerified = context.auth.token.email_verified === true;
    const whitelist = getAdminWhitelist();
    if (whitelist.length === 0) {
        if (emailVerified && context.auth.token.admin === true) {
            return { uid: context.auth.uid, email };
        }
        throw new functions.https.HttpsError('permission-denied', 'Server admin email whitelist is not configured');
    }
    if (!emailVerified || !whitelist.includes(email)) {
        throw new functions.https.HttpsError('permission-denied', 'Forbidden: Only the designated authorized admin email can approve or reject deposits');
    }
    return { uid: context.auth.uid, email };
}
function getAppBaseUrl() {
    return (process.env.APP_URL || '').replace(/\/+$/, '');
}
function hashToken(rawToken) {
    return crypto
        .createHash('sha256')
        .update(String(rawToken || '').trim())
        .digest('hex');
}
function constantTimeHashEqual(expected, actual) {
    if (!expected || !actual || expected.length !== actual.length)
        return false;
    try {
        return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(actual, 'hex'));
    }
    catch {
        return false;
    }
}
function generateTokenPair() {
    const approveToken = crypto.randomBytes(32).toString('hex');
    const rejectToken = crypto.randomBytes(32).toString('hex');
    return {
        approveToken,
        rejectToken,
        approveTokenHash: hashToken(approveToken),
        rejectTokenHash: hashToken(rejectToken),
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    };
}
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
async function sendResendAdminNotification(params) {
    const apiKey = (RESEND_API_KEY_SECRET.value() || process.env.RESEND_API_KEY || '').trim();
    const adminEmail = getPrimaryAdminEmail();
    const fromEmail = (process.env.RESEND_FROM_EMAIL || 'Babu22 Security <onboarding@resend.dev>').trim();
    if (!apiKey || apiKey.includes('YOUR_RESEND')) {
        return { sent: false, reason: 'RESEND_API_KEY secret is not configured.' };
    }
    if (!adminEmail || adminEmail.toUpperCase().includes('YOUR_ADMIN_EMAIL')) {
        return { sent: false, reason: 'ADMIN_EMAIL is not configured.' };
    }
    const baseUrl = getAppBaseUrl();
    const approveUrl = `${baseUrl}/admin/review?action=approve&requestId=${encodeURIComponent(params.requestId)}&token=${encodeURIComponent(params.approveToken)}`;
    const rejectUrl = `${baseUrl}/admin/review?action=reject&requestId=${encodeURIComponent(params.requestId)}&token=${encodeURIComponent(params.rejectToken)}`;
    const resend = new resend_1.Resend(apiKey);
    const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [adminEmail],
        subject: `[Deposit Pending] BDT ${params.amount} via ${params.paymentMethod.toUpperCase()} (${params.transactionId})`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 24px; border-radius: 16px; border: 1px solid #1e293b;">
        <h2 style="color: #fbbf24; margin-top: 0;">Deposit Request Pending Verification</h2>
        <p style="color: #cbd5e1; font-size: 13px;">Verify payment details and screenshot below. Balance remains unchanged until approved.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #020617;">
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Deposit Request ID</td><td style="padding: 8px 12px; font-family: monospace; color: #fbbf24;">${escapeHtml(params.requestId)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Username</td><td style="padding: 8px 12px;">${escapeHtml(params.username)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">User UID</td><td style="padding: 8px 12px; font-family: monospace;">${escapeHtml(params.userId)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Amount</td><td style="padding: 8px 12px; color: #34d399; font-weight: bold;">BDT ${Number(params.amount).toLocaleString('en-US')}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Payment Method</td><td style="padding: 8px 12px; text-transform: uppercase;">${escapeHtml(params.paymentMethod)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Sender Number</td><td style="padding: 8px 12px; font-family: monospace;">${escapeHtml(params.senderNumber)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Transaction ID</td><td style="padding: 8px 12px; font-family: monospace; color: #fbbf24; font-weight: bold;">${escapeHtml(params.transactionId)}</td></tr>
          <tr><td style="padding: 8px 12px; color: #94a3b8;">Request Date & Time</td><td style="padding: 8px 12px;">${escapeHtml(params.createdAtIso)}</td></tr>
        </table>
        ${params.screenshotUrl
            ? `<div style="margin: 16px 0;"><div style="font-size: 12px; color: #cbd5e1; margin-bottom: 6px;">Payment Screenshot</div><img src="${escapeHtml(params.screenshotUrl)}" alt="Payment Screenshot" style="max-width: 100%; max-height: 340px; border-radius: 8px;" /></div>`
            : ''}
        <table style="width: 100%; border-collapse: separate; border-spacing: 10px 0; margin: 20px 0;">
          <tr>
            <td style="width: 50%; text-align: center;">
              <a href="${escapeHtml(approveUrl)}" style="display: block; background: #10b981; color: #022c22; font-weight: 900; text-decoration: none; padding: 13px 16px; border-radius: 10px;">APPROVE DEPOSIT</a>
            </td>
            <td style="width: 50%; text-align: center;">
              <a href="${escapeHtml(rejectUrl)}" style="display: block; background: #e11d48; color: #ffffff; font-weight: 900; text-decoration: none; padding: 13px 16px; border-radius: 10px;">REJECT DEPOSIT</a>
            </td>
          </tr>
        </table>
        <p style="color: #64748b; font-size: 12px;">Single-use approval links expire in 30 minutes (${escapeHtml(params.expiresAtIso)}) and require Google Sign-In with the whitelisted admin email.</p>
      </div>
    `,
        text: `Deposit Request Pending\nRequest ID: ${params.requestId}\nUsername: ${params.username}\nUser UID: ${params.userId}\nAmount: BDT ${params.amount}\nMethod: ${params.paymentMethod}\nSender: ${params.senderNumber}\nTransaction ID: ${params.transactionId}\nScreenshot: ${params.screenshotUrl}\nDate: ${params.createdAtIso}\n\nAPPROVE DEPOSIT: ${approveUrl}\nREJECT DEPOSIT: ${rejectUrl}`,
    });
    if (error) {
        return { sent: false, reason: error.message };
    }
    return { sent: true, emailId: data?.id };
}
async function sendResendUserDecisionEmail(params) {
    const email = (params.userEmail || '').trim().toLowerCase();
    if (!email || !email.includes('@') || email.endsWith('@babu22.local'))
        return;
    const apiKey = (RESEND_API_KEY_SECRET.value() || process.env.RESEND_API_KEY || '').trim();
    if (!apiKey || apiKey.includes('YOUR_RESEND'))
        return;
    const fromEmail = (process.env.RESEND_FROM_EMAIL || 'Babu22 Security <onboarding@resend.dev>').trim();
    const isApproved = params.decision === 'approved';
    const resend = new resend_1.Resend(apiKey);
    await resend.emails.send({
        from: fromEmail,
        to: [email],
        subject: isApproved
            ? `[Approved] BDT ${params.amount} credited (${params.requestId})`
            : `[Rejected] Deposit request ${params.requestId} update`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 24px; border-radius: 14px; border: 1px solid #1e293b;">
        <h2 style="color: ${isApproved ? '#34d399' : '#fb7185'}; margin-top: 0;">
          ${isApproved ? 'Deposit Approved & Credited' : 'Deposit Request Rejected'}
        </h2>
        <p style="color: #cbd5e1; font-size: 14px;">
          Hello ${escapeHtml(params.username)},<br/>
          ${isApproved
            ? `Your deposit of <strong>BDT ${params.amount}</strong> (TrxID: ${escapeHtml(params.transactionId)}) has been approved and added to your wallet.`
            : `Your deposit request of <strong>BDT ${params.amount}</strong> (TrxID: ${escapeHtml(params.transactionId)}) was rejected.${params.rejectionReason ? ` Reason: ${escapeHtml(params.rejectionReason)}` : ''}`}
        </p>
      </div>
    `,
        text: isApproved
            ? `Deposit Approved: BDT ${params.amount} (${params.requestId})`
            : `Deposit Rejected: BDT ${params.amount} (${params.requestId}) - ${params.rejectionReason || ''}`,
    });
}
/**
 * Callable Function: Submit Manual Deposit Request
 * Validates inputs & screenshotUrl, generates 30-min single-use hashed tokens,
 * saves in Firestore as `pending` (balance untouched), and emails admin via Resend.
 */
exports.submitDepositRequest = functions
    .runWith({ secrets: [RESEND_API_KEY_SECRET] })
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
    }
    const paymentMethod = String(data?.paymentMethod || data?.method || '')
        .trim()
        .toLowerCase();
    const senderNumber = String(data?.senderNumber || '').trim();
    const rawTrx = String(data?.transactionId || data?.trxId || '');
    const screenshotUrl = String(data?.screenshotUrl || '').trim();
    const numAmount = Number(data?.amount);
    if (!['bkash', 'nagad', 'rocket', 'upay'].includes(paymentMethod)) {
        throw new functions.https.HttpsError('invalid-argument', 'Unsupported payment method');
    }
    const settingsSnap = await db.collection('app_settings').doc('global').get();
    const minDeposit = settingsSnap.exists ? Number(settingsSnap.data()?.minDeposit || 200) : 200;
    const maxDeposit = settingsSnap.exists ? Number(settingsSnap.data()?.maxDeposit || 50000) : 50000;
    if (!Number.isFinite(numAmount) || numAmount < minDeposit || numAmount > maxDeposit) {
        throw new functions.https.HttpsError('invalid-argument', `Deposit amount must be between ${minDeposit} and ${maxDeposit}`);
    }
    if (!/^01[3-9]\d{8}$/.test(senderNumber)) {
        throw new functions.https.HttpsError('invalid-argument', 'Valid 11-digit sender mobile number is required (01XXXXXXXXX)');
    }
    const cleanTrx = rawTrx.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanTrx.length < 6) {
        throw new functions.https.HttpsError('invalid-argument', 'Transaction ID must be at least 6 alphanumeric characters');
    }
    if (!screenshotUrl || !screenshotUrl.startsWith('https://')) {
        throw new functions.https.HttpsError('invalid-argument', 'Payment screenshot URL is required');
    }
    const userId = context.auth.uid;
    const userEmail = String(context.auth.token.email || '');
    const username = String(context.auth.token.name || userEmail.split('@')[0] || 'Player').slice(0, 64);
    const requestId = `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const tokenPair = generateTokenPair();
    const now = firestore_2.FieldValue.serverTimestamp();
    const expiresTs = firestore_2.Timestamp.fromDate(tokenPair.expiresAt);
    await db.runTransaction(async (transaction) => {
        const reservedRef = db.collection('reserved_trx_ids').doc(cleanTrx);
        const reservedDoc = await transaction.get(reservedRef);
        if (reservedDoc.exists) {
            throw new functions.https.HttpsError('already-exists', 'This Transaction ID has already been submitted and cannot be reused.');
        }
        const userRef = db.collection('users').doc(userId);
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists) {
            transaction.set(userRef, {
                uid: userId,
                name: username,
                username,
                email: userEmail,
                balance: 0,
                bonusBalance: 0,
                reservedBalance: 0,
                vipPoints: 0,
                role: 'user',
                createdAt: now,
                updatedAt: now,
            });
        }
        transaction.set(reservedRef, {
            trxId: cleanTrx,
            userId,
            depositId: requestId,
            credited: false,
            reservedAt: now,
        });
        const depositRef = db.collection('depositRequests').doc(requestId);
        transaction.set(depositRef, {
            requestId,
            id: requestId,
            userId,
            username,
            userEmail,
            paymentMethod,
            method: paymentMethod,
            amount: numAmount,
            senderNumber,
            transactionId: cleanTrx,
            trxId: cleanTrx,
            screenshotUrl,
            approveTokenHash: tokenPair.approveTokenHash,
            rejectTokenHash: tokenPair.rejectTokenHash,
            tokenExpiresAt: expiresTs,
            tokenUsed: false,
            tokenUsedAt: null,
            status: 'pending',
            adminEmailSent: false,
            createdAt: now,
            reviewedAt: null,
        });
        transaction.set(db.collection('depositApprovalTokens').doc(tokenPair.approveTokenHash), {
            tokenHash: tokenPair.approveTokenHash,
            depositId: requestId,
            action: 'approve',
            expiresAt: expiresTs,
            used: false,
            createdAt: now,
        });
        transaction.set(db.collection('depositApprovalTokens').doc(tokenPair.rejectTokenHash), {
            tokenHash: tokenPair.rejectTokenHash,
            depositId: requestId,
            action: 'reject',
            expiresAt: expiresTs,
            used: false,
            createdAt: now,
        });
    });
    const emailResult = await sendResendAdminNotification({
        requestId,
        username,
        userId,
        amount: numAmount,
        paymentMethod,
        senderNumber,
        transactionId: cleanTrx,
        screenshotUrl,
        createdAtIso: new Date().toISOString(),
        approveToken: tokenPair.approveToken,
        rejectToken: tokenPair.rejectToken,
        expiresAtIso: tokenPair.expiresAt.toISOString(),
    });
    await db.collection('depositRequests').doc(requestId).update({
        adminEmailSent: emailResult.sent,
        adminEmailId: emailResult.emailId || null,
    });
    return {
        success: true,
        requestId,
        transactionId: cleanTrx,
        status: 'pending',
        emailNotification: emailResult,
    };
});
/**
 * Firestore Trigger: Idempotent Admin Email dispatcher if created without token hashes.
 */
exports.onDepositRequestCreated = (0, firestore_1.onDocumentCreated)({
    document: 'depositRequests/{requestId}',
    database: DATABASE_ID,
    secrets: [RESEND_API_KEY_SECRET],
}, async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const data = snap.data();
    if (!data || data.status !== 'pending' || data.adminEmailSent === true)
        return;
    // Skip if already minted by Express or submitDepositRequest (tokenHashes already exist)
    if (data.approveTokenHash && data.rejectTokenHash)
        return;
    const tokenPair = generateTokenPair();
    const expiresTs = firestore_2.Timestamp.fromDate(tokenPair.expiresAt);
    await db.runTransaction(async (tx) => {
        tx.update(snap.ref, {
            approveTokenHash: tokenPair.approveTokenHash,
            rejectTokenHash: tokenPair.rejectTokenHash,
            tokenExpiresAt: expiresTs,
            tokenUsed: false,
            tokenUsedAt: null,
        });
        tx.set(db.collection('depositApprovalTokens').doc(tokenPair.approveTokenHash), {
            tokenHash: tokenPair.approveTokenHash,
            depositId: snap.id,
            action: 'approve',
            expiresAt: expiresTs,
            used: false,
            createdAt: firestore_2.FieldValue.serverTimestamp(),
        });
        tx.set(db.collection('depositApprovalTokens').doc(tokenPair.rejectTokenHash), {
            tokenHash: tokenPair.rejectTokenHash,
            depositId: snap.id,
            action: 'reject',
            expiresAt: expiresTs,
            used: false,
            createdAt: firestore_2.FieldValue.serverTimestamp(),
        });
    });
    const result = await sendResendAdminNotification({
        requestId: data.requestId || snap.id,
        username: data.username || 'Player',
        userId: data.userId || '',
        amount: Number(data.amount || 0),
        paymentMethod: data.paymentMethod || data.method || 'bkash',
        senderNumber: data.senderNumber || '',
        transactionId: data.transactionId || data.trxId || '',
        screenshotUrl: data.screenshotUrl || '',
        createdAtIso: new Date().toISOString(),
        approveToken: tokenPair.approveToken,
        rejectToken: tokenPair.rejectToken,
        expiresAtIso: tokenPair.expiresAt.toISOString(),
    });
    await snap.ref.update({
        adminEmailSent: result.sent,
        adminEmailError: result.sent ? null : result.reason || 'Email not sent',
    });
});
/**
 * Callable Function: Verify Standalone Email Approval/Rejection Link
 */
exports.verifyDepositEmailLink = functions.https.onCall(async (data, context) => {
    const adminInfo = assertWhitelistedAdmin(context);
    const requestType = String(data?.requestType || 'deposit').trim().toLowerCase() === 'withdraw'
        ? 'withdraw'
        : 'deposit';
    const requestId = String(data?.requestId || '').trim();
    const rawToken = String(data?.token || '').trim();
    const action = String(data?.action || '').trim().toLowerCase();
    if (!requestId || !rawToken || (action !== 'approve' && action !== 'reject')) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid approval link parameters');
    }
    const colName = requestType === 'withdraw' ? 'withdrawal_requests' : 'depositRequests';
    const snap = await db.collection(colName).doc(requestId).get();
    if (!snap.exists) {
        return { valid: false, tokenStatus: 'not_found' };
    }
    const rec = snap.data();
    const candidateHash = hashToken(rawToken);
    const expectedHash = action === 'approve' ? rec.approveTokenHash : rec.rejectTokenHash;
    if (!constantTimeHashEqual(expectedHash, candidateHash)) {
        return { valid: false, tokenStatus: 'invalid_token' };
    }
    if (rec.tokenUsed === true || rec.tokenUsedAt) {
        return { valid: false, tokenStatus: 'used', status: rec.status };
    }
    if (rec.status !== 'pending') {
        return { valid: false, tokenStatus: 'already_processed', status: rec.status };
    }
    const expiresDate = rec.tokenExpiresAt && typeof rec.tokenExpiresAt.toDate === 'function'
        ? rec.tokenExpiresAt.toDate()
        : new Date(0);
    if (expiresDate.getTime() <= Date.now()) {
        return { valid: false, tokenStatus: 'expired' };
    }
    const payload = requestType === 'withdraw'
        ? {
            requestId: rec.requestId || snap.id,
            username: rec.username,
            userId: rec.userId,
            amount: rec.amount,
            paymentMethod: rec.method || rec.paymentMethod,
            accountNumber: rec.accountNumber || '',
            status: rec.status,
        }
        : {
            requestId: rec.requestId || snap.id,
            username: rec.username,
            userId: rec.userId,
            amount: rec.amount,
            paymentMethod: rec.paymentMethod || rec.method,
            senderNumber: rec.senderNumber,
            transactionId: rec.transactionId || rec.trxId,
            screenshotUrl: rec.screenshotUrl || '',
            status: rec.status,
        };
    return {
        valid: true,
        tokenStatus: 'valid',
        requestType,
        adminEmail: adminInfo.email,
        deposit: requestType === 'deposit' ? payload : undefined,
        record: payload,
    };
});
/**
 * Callable Function: Confirm Deposit Approval or Rejection via Email Token
 * Executes atomically in a Firestore Transaction, credits exact amount once,
 * invalidates both tokens, records wallet history & audit log, and emails user.
 */
exports.confirmDepositEmailDecision = functions
    .runWith({ secrets: [RESEND_API_KEY_SECRET] })
    .https.onCall(async (data, context) => {
    const adminInfo = assertWhitelistedAdmin(context);
    const requestType = String(data?.requestType || 'deposit').trim().toLowerCase() === 'withdraw'
        ? 'withdraw'
        : 'deposit';
    const requestId = String(data?.requestId || '').trim();
    const rawToken = String(data?.token || '').trim();
    const action = String(data?.action || '').trim().toLowerCase();
    const rejectionReason = String(data?.rejectionReason || 'Request could not be verified by admin').slice(0, 200);
    if (!requestId || !rawToken || (action !== 'approve' && action !== 'reject')) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid decision parameters');
    }
    const candidateHash = hashToken(rawToken);
    const now = firestore_2.FieldValue.serverTimestamp();
    if (requestType === 'withdraw') {
        const wthTxResult = await db.runTransaction(async (transaction) => {
            const wthRef = db.collection('withdrawal_requests').doc(requestId);
            const wthDoc = await transaction.get(wthRef);
            if (!wthDoc.exists) {
                throw new functions.https.HttpsError('not-found', 'Withdrawal request not found');
            }
            const wthData = wthDoc.data();
            const expectedHash = action === 'approve' ? wthData.approveTokenHash : wthData.rejectTokenHash;
            if (!constantTimeHashEqual(expectedHash, candidateHash)) {
                throw new functions.https.HttpsError('permission-denied', 'Invalid approval token');
            }
            if (wthData.tokenUsed === true || wthData.tokenUsedAt) {
                throw new functions.https.HttpsError('failed-precondition', 'Approval token already used');
            }
            if (wthData.status !== 'pending') {
                throw new functions.https.HttpsError('failed-precondition', `Withdrawal request is already ${wthData.status}`);
            }
            const expiresDate = wthData.tokenExpiresAt && typeof wthData.tokenExpiresAt.toDate === 'function'
                ? wthData.tokenExpiresAt.toDate()
                : new Date(0);
            if (expiresDate.getTime() <= Date.now()) {
                throw new functions.https.HttpsError('deadline-exceeded', 'Approval token has expired');
            }
            if (wthData.approveTokenHash) {
                transaction.set(db.collection('depositApprovalTokens').doc(wthData.approveTokenHash), { used: true, usedAt: now, usedByEmail: adminInfo.email }, { merge: true });
            }
            if (wthData.rejectTokenHash) {
                transaction.set(db.collection('depositApprovalTokens').doc(wthData.rejectTokenHash), { used: true, usedAt: now, usedByEmail: adminInfo.email }, { merge: true });
            }
            const amount = Number(wthData.amount);
            const userId = String(wthData.userId || '').trim();
            const userRef = db.collection('users').doc(userId);
            const userDoc = await transaction.get(userRef);
            const curBal = userDoc.exists ? Number(userDoc.data()?.balance || 0) : 0;
            const curReserved = userDoc.exists ? Number(userDoc.data()?.reservedBalance || 0) : 0;
            if (action === 'approve') {
                transaction.set(userRef, {
                    reservedBalance: Math.max(0, Number((curReserved - amount).toFixed(2))),
                    updatedAt: now,
                }, { merge: true });
                transaction.update(wthRef, {
                    status: 'completed',
                    tokenUsed: true,
                    tokenUsedAt: now,
                    approveTokenHash: firestore_2.FieldValue.delete(),
                    rejectTokenHash: firestore_2.FieldValue.delete(),
                    processedAt: now,
                    processedBy: 'Verified Admin',
                });
                transaction.set(db.collection('transactions').doc(`tx_${requestId}`), {
                    transactionId: `tx_${requestId}`,
                    userId,
                    amount,
                    type: 'withdrawal',
                    paymentMethod: wthData.method || 'bkash',
                    requestId,
                    approvedBy: 'Verified Admin',
                    status: 'completed',
                    createdAt: now,
                });
                const auditRef = db.collection('admin_audit_logs').doc();
                transaction.set(auditRef, {
                    id: auditRef.id,
                    adminUid: adminInfo.uid,
                    adminEmail: adminInfo.email,
                    action: 'WITHDRAWAL_APPROVED_EMAIL_TOKEN',
                    targetId: requestId,
                    details: `Approved withdrawal BDT ${amount} for user ${userId} (${wthData.accountNumber})`,
                    timestamp: now,
                });
                return {
                    decision: 'completed',
                    userEmail: wthData.userEmail || '',
                    username: wthData.username || 'Player',
                    paymentMethod: wthData.method || 'bkash',
                    accountNumber: wthData.accountNumber || '',
                    amount,
                };
            }
            // Reject & refund reserved amount back to user balance
            transaction.set(userRef, {
                balance: Number((curBal + amount).toFixed(2)),
                reservedBalance: Math.max(0, Number((curReserved - amount).toFixed(2))),
                updatedAt: now,
            }, { merge: true });
            transaction.update(wthRef, {
                status: 'rejected',
                tokenUsed: true,
                tokenUsedAt: now,
                approveTokenHash: firestore_2.FieldValue.delete(),
                rejectTokenHash: firestore_2.FieldValue.delete(),
                processedAt: now,
                processedBy: 'Verified Admin',
                rejectionReason,
            });
            const auditRef = db.collection('admin_audit_logs').doc();
            transaction.set(auditRef, {
                id: auditRef.id,
                adminUid: adminInfo.uid,
                adminEmail: adminInfo.email,
                action: 'WITHDRAWAL_REJECTED_REFUNDED_EMAIL_TOKEN',
                targetId: requestId,
                details: `Rejected & refunded BDT ${amount} for ${userId}: ${rejectionReason}`,
                timestamp: now,
            });
            return {
                decision: 'rejected',
                userEmail: wthData.userEmail || '',
                username: wthData.username || 'Player',
                paymentMethod: wthData.method || 'bkash',
                accountNumber: wthData.accountNumber || '',
                amount,
                rejectionReason,
            };
        });
        const userEmail = String(wthTxResult.userEmail || '').trim().toLowerCase();
        const apiKey = (RESEND_API_KEY_SECRET.value() || process.env.RESEND_API_KEY || '').trim();
        if (userEmail && userEmail.includes('@') && !userEmail.endsWith('@babu22.local') && apiKey && !apiKey.includes('YOUR_RESEND')) {
            const resend = new resend_1.Resend(apiKey);
            const isComp = wthTxResult.decision === 'completed';
            await resend.emails
                .send({
                from: (process.env.RESEND_FROM_EMAIL || 'Babu22 Security <onboarding@resend.dev>').trim(),
                to: [userEmail],
                subject: isComp
                    ? `[Withdrawal Sent] BDT ${wthTxResult.amount} (${requestId})`
                    : `[Withdrawal Refunded] BDT ${wthTxResult.amount} returned to wallet (${requestId})`,
                html: `<p>Hello ${escapeHtml(wthTxResult.username)},</p><p>${isComp
                    ? `Your withdrawal of BDT ${wthTxResult.amount} (${escapeHtml(wthTxResult.accountNumber)}) has been completed.`
                    : `Your withdrawal of BDT ${wthTxResult.amount} was rejected and refunded to your wallet.`}</p>`,
            })
                .catch(() => { });
        }
        return {
            success: true,
            requestType: 'withdraw',
            requestId,
            ...wthTxResult,
        };
    }
    const txResult = await db.runTransaction(async (transaction) => {
        const depRef = db.collection('depositRequests').doc(requestId);
        const depDoc = await transaction.get(depRef);
        if (!depDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'Deposit request not found');
        }
        const depData = depDoc.data();
        const expectedHash = action === 'approve' ? depData.approveTokenHash : depData.rejectTokenHash;
        if (!constantTimeHashEqual(expectedHash, candidateHash)) {
            throw new functions.https.HttpsError('permission-denied', 'Invalid approval token');
        }
        if (depData.tokenUsed === true || depData.tokenUsedAt) {
            throw new functions.https.HttpsError('failed-precondition', 'Approval token has already been used');
        }
        if (depData.status !== 'pending') {
            throw new functions.https.HttpsError('failed-precondition', `Deposit request is already ${depData.status}`);
        }
        const expiresDate = depData.tokenExpiresAt && typeof depData.tokenExpiresAt.toDate === 'function'
            ? depData.tokenExpiresAt.toDate()
            : new Date(0);
        if (expiresDate.getTime() <= Date.now()) {
            throw new functions.https.HttpsError('deadline-exceeded', 'Approval token has expired');
        }
        // Invalidate BOTH single-use tokens
        if (depData.approveTokenHash) {
            transaction.set(db.collection('depositApprovalTokens').doc(depData.approveTokenHash), { used: true, usedAt: now, usedByEmail: adminInfo.email }, { merge: true });
        }
        if (depData.rejectTokenHash) {
            transaction.set(db.collection('depositApprovalTokens').doc(depData.rejectTokenHash), { used: true, usedAt: now, usedByEmail: adminInfo.email }, { merge: true });
        }
        const cleanTrx = String(depData.transactionId || depData.trxId || '')
            .trim()
            .toUpperCase();
        const amount = Number(depData.amount);
        const userId = String(depData.userId || '').trim();
        if (action === 'approve') {
            if (!cleanTrx || !Number.isFinite(amount) || amount <= 0 || !userId) {
                throw new functions.https.HttpsError('failed-precondition', 'Invalid deposit record');
            }
            const reservedRef = db.collection('reserved_trx_ids').doc(cleanTrx);
            const reservedDoc = await transaction.get(reservedRef);
            if (reservedDoc.exists && reservedDoc.data()?.credited === true) {
                throw new functions.https.HttpsError('already-exists', 'This Transaction ID has already been credited');
            }
            const userRef = db.collection('users').doc(userId);
            const userDoc = await transaction.get(userRef);
            const currentBal = userDoc.exists ? Number(userDoc.data()?.balance || 0) : 0;
            const currentPts = userDoc.exists ? Number(userDoc.data()?.vipPoints || 0) : 0;
            const vipEarned = Math.max(10, Math.round(amount / 20));
            const newBalance = Number((currentBal + amount).toFixed(2));
            transaction.set(userRef, {
                uid: userId,
                name: depData.username || userDoc.data()?.name || 'Player',
                email: depData.userEmail || userDoc.data()?.email || '',
                balance: newBalance,
                vipPoints: currentPts + vipEarned,
                updatedAt: now,
            }, { merge: true });
            transaction.update(depRef, {
                status: 'approved',
                tokenUsed: true,
                tokenUsedAt: now,
                approveTokenHash: firestore_2.FieldValue.delete(),
                rejectTokenHash: firestore_2.FieldValue.delete(),
                reviewedAt: now,
                reviewedBy: 'Verified Admin',
                reviewedByUid: adminInfo.uid,
            });
            transaction.set(reservedRef, {
                trxId: cleanTrx,
                userId,
                depositId: requestId,
                credited: true,
                approvedAt: now,
            }, { merge: true });
            const txRef = db.collection('transactions').doc(`tx_${requestId}`);
            transaction.set(txRef, {
                transactionId: cleanTrx,
                userId,
                amount,
                type: 'deposit',
                paymentMethod: depData.paymentMethod || depData.method || 'bkash',
                requestId,
                depositId: requestId,
                approvedBy: 'Verified Admin',
                status: 'approved',
                createdAt: now,
            });
            const auditRef = db.collection('admin_audit_logs').doc();
            transaction.set(auditRef, {
                id: auditRef.id,
                adminUid: adminInfo.uid,
                adminEmail: adminInfo.email,
                action: 'DEPOSIT_APPROVED_EMAIL_TOKEN',
                targetId: requestId,
                details: `Approved BDT ${amount} for user ${userId} (TrxID: ${cleanTrx})`,
                timestamp: now,
            });
            return {
                decision: 'approved',
                userEmail: depData.userEmail || '',
                username: depData.username || 'Player',
                paymentMethod: depData.paymentMethod || depData.method || 'bkash',
                amount,
                transactionId: cleanTrx,
                newBalance,
            };
        }
        // Reject flow
        transaction.update(depRef, {
            status: 'rejected',
            tokenUsed: true,
            tokenUsedAt: now,
            approveTokenHash: firestore_2.FieldValue.delete(),
            rejectTokenHash: firestore_2.FieldValue.delete(),
            reviewedAt: now,
            reviewedBy: 'Verified Admin',
            reviewedByUid: adminInfo.uid,
            rejectionReason,
        });
        const auditRef = db.collection('admin_audit_logs').doc();
        transaction.set(auditRef, {
            id: auditRef.id,
            adminUid: adminInfo.uid,
            adminEmail: adminInfo.email,
            action: 'DEPOSIT_REJECTED_EMAIL_TOKEN',
            targetId: requestId,
            details: `Rejected deposit BDT ${amount} (TrxID: ${cleanTrx}): ${rejectionReason}`,
            timestamp: now,
        });
        return {
            decision: 'rejected',
            userEmail: depData.userEmail || '',
            username: depData.username || 'Player',
            paymentMethod: depData.paymentMethod || depData.method || 'bkash',
            amount,
            transactionId: cleanTrx,
            rejectionReason,
        };
    });
    await sendResendUserDecisionEmail({
        userEmail: txResult.userEmail,
        username: txResult.username,
        requestId,
        amount: txResult.amount,
        paymentMethod: txResult.paymentMethod,
        transactionId: txResult.transactionId,
        decision: txResult.decision,
        rejectionReason: txResult.decision === 'rejected' ? txResult.rejectionReason : undefined,
    }).catch((err) => console.warn('[User Decision Email Notice]:', err));
    return {
        success: true,
        requestId,
        ...txResult,
    };
});
/**
 * Callable Function: Submit Withdrawal Request
 * Atomically reserves balance, generates single-use hashed approval/rejection tokens,
 * and sends email notification to the designated admin inbox.
 */
exports.submitWithdrawalRequest = functions
    .runWith({ secrets: [RESEND_API_KEY_SECRET] })
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
    }
    const method = String(data?.method || data?.paymentMethod || '')
        .trim()
        .toLowerCase();
    const accountNumber = String(data?.accountNumber || '').trim().replace(/[\s-]/g, '');
    const userId = context.auth.uid;
    const userEmail = String(context.auth.token.email || '');
    const username = String(context.auth.token.name || userEmail.split('@')[0] || 'Player').slice(0, 64);
    const numAmount = Number(data?.amount);
    if (!['bkash', 'nagad', 'rocket', 'upay'].includes(method)) {
        throw new functions.https.HttpsError('invalid-argument', 'Unsupported payout method');
    }
    if (!Number.isFinite(numAmount) || numAmount < 500) {
        throw new functions.https.HttpsError('invalid-argument', 'Minimum withdrawal is BDT 500');
    }
    if (!/^01[3-9]\d{8}$/.test(accountNumber)) {
        throw new functions.https.HttpsError('invalid-argument', 'Valid 11-digit mobile number required');
    }
    const requestId = `WTH-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const tokenPair = generateTokenPair();
    const now = firestore_2.FieldValue.serverTimestamp();
    const expiresTs = firestore_2.Timestamp.fromDate(tokenPair.expiresAt);
    const txResult = await db.runTransaction(async (transaction) => {
        const userRef = db.collection('users').doc(userId);
        const userDoc = await transaction.get(userRef);
        const currentBal = userDoc.exists ? Number(userDoc.data()?.balance || 0) : 0;
        if (currentBal < numAmount) {
            throw new functions.https.HttpsError('failed-precondition', 'Insufficient balance');
        }
        const currentReserved = userDoc.exists ? Number(userDoc.data()?.reservedBalance || 0) : 0;
        const newBalance = +(currentBal - numAmount).toFixed(2);
        transaction.set(userRef, {
            balance: newBalance,
            reservedBalance: +(currentReserved + numAmount).toFixed(2),
            updatedAt: now,
        }, { merge: true });
        const wthRef = db.collection('withdrawal_requests').doc(requestId);
        transaction.set(wthRef, {
            id: requestId,
            requestId,
            userId,
            username,
            userEmail,
            method,
            amount: numAmount,
            accountNumber,
            approveTokenHash: tokenPair.approveTokenHash,
            rejectTokenHash: tokenPair.rejectTokenHash,
            tokenExpiresAt: expiresTs,
            tokenUsed: false,
            tokenUsedAt: null,
            status: 'pending',
            createdAt: now,
        });
        return { newBalance };
    });
    const apiKey = (RESEND_API_KEY_SECRET.value() || process.env.RESEND_API_KEY || '').trim();
    const adminEmail = getPrimaryAdminEmail();
    let emailSent = false;
    if (apiKey && !apiKey.includes('YOUR_RESEND') && adminEmail) {
        const baseUrl = getAppBaseUrl();
        const approveUrl = `${baseUrl}/admin/review?type=withdraw&action=approve&requestId=${encodeURIComponent(requestId)}&token=${encodeURIComponent(tokenPair.approveToken)}`;
        const rejectUrl = `${baseUrl}/admin/review?type=withdraw&action=reject&requestId=${encodeURIComponent(requestId)}&token=${encodeURIComponent(tokenPair.rejectToken)}`;
        const resend = new resend_1.Resend(apiKey);
        const { error } = await resend.emails.send({
            from: (process.env.RESEND_FROM_EMAIL || 'Babu22 Security <onboarding@resend.dev>').trim(),
            to: [adminEmail],
            subject: `[Withdrawal Pending] BDT ${numAmount} via ${method.toUpperCase()} (${accountNumber})`,
            html: `<div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 24px; border-radius: 16px;">
          <h2 style="color: #fbbf24;">Withdrawal Request Pending Verification</h2>
          <p>Request ID: <strong>${escapeHtml(requestId)}</strong><br/>Username: ${escapeHtml(username)}<br/>Amount: BDT ${numAmount}<br/>Method: ${escapeHtml(method.toUpperCase())}<br/>Account: ${escapeHtml(accountNumber)}</p>
          <p><a href="${escapeHtml(approveUrl)}" style="background:#10b981;color:#022c22;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">APPROVE WITHDRAWAL</a> &nbsp;
          <a href="${escapeHtml(rejectUrl)}" style="background:#e11d48;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">REJECT & REFUND</a></p>
        </div>`,
            text: `Withdrawal Pending\nID: ${requestId}\nAmount: BDT ${numAmount}\nMethod: ${method}\nAccount: ${accountNumber}\nAPPROVE: ${approveUrl}\nREJECT: ${rejectUrl}`,
        });
        emailSent = !error;
    }
    return {
        success: true,
        requestId,
        newBalance: txResult.newBalance,
        emailNotification: { sent: emailSent },
    };
});
//# sourceMappingURL=index.js.map