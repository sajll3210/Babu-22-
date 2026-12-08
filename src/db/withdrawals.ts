import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminAuditLogs,
  users,
  walletTransactions,
  withdrawalRequests,
} from './schema.ts';
import { constantTimeHashEqual, hashApprovalToken } from '../lib/tokens.ts';
import type { TokenCheckStatus } from './deposits.ts';

export interface CreatePendingWithdrawalInput {
  requestCode?: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  accountNumber: string;
  approveTokenHash: string;
  rejectTokenHash: string;
  tokenExpiresAt: Date;
}

export interface SanitizedWithdrawalRecord {
  id: number;
  requestCode: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  accountNumber: string;
  status: string;
  processedBy: string | null;
  rejectionReason: string | null;
  createdAt: Date;
  processedAt: Date | null;
}

function sanitizeWithdrawalRow(
  row: typeof withdrawalRequests.$inferSelect,
  includeAdminEmail = false
): SanitizedWithdrawalRecord {
  return {
    id: row.id,
    requestCode: row.requestCode,
    userId: row.userId,
    userUid: row.userUid,
    userEmail: row.userEmail,
    username: row.username,
    method: row.method,
    amount: row.amount,
    accountNumber: row.accountNumber,
    status: row.status,
    processedBy: row.processedBy
      ? includeAdminEmail
        ? row.processedBy
        : 'Verified Admin'
      : null,
    rejectionReason: row.rejectionReason || null,
    createdAt: row.createdAt,
    processedAt: row.processedAt || null,
  };
}

export async function createPendingWithdrawal(input: CreatePendingWithdrawalInput): Promise<{
  withdrawal: SanitizedWithdrawalRecord;
  newBalance: number;
}> {
  try {
    return await db.transaction(async (tx) => {
      // Atomically check & reserve balance so the same funds cannot be withdrawn twice
      const [debitedUser] = await tx
        .update(users)
        .set({
          balance: sql`${users.balance} - ${input.amount}`,
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, input.userId), gte(users.balance, input.amount)))
        .returning();

      if (!debitedUser) {
        throw new Error('INSUFFICIENT_BALANCE');
      }

      const rawCode = (input.requestCode || '').trim().toUpperCase();
      const requestCode = /^WTH-\d{10,16}-[A-Z0-9]{4,8}$/.test(rawCode)
        ? rawCode
        : `WTH-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      const [created] = await tx
        .insert(withdrawalRequests)
        .values({
          requestCode,
          userId: input.userId,
          userUid: input.userUid,
          userEmail: input.userEmail,
          username: input.username,
          method: input.method,
          amount: input.amount,
          accountNumber: input.accountNumber,
          approveTokenHash: input.approveTokenHash,
          rejectTokenHash: input.rejectTokenHash,
          tokenExpiresAt: input.tokenExpiresAt,
          status: 'pending',
        })
        .returning();

      return {
        withdrawal: sanitizeWithdrawalRow(created, false),
        newBalance: Number(debitedUser.balance),
      };
    });
  } catch (error: any) {
    if (error?.message === 'INSUFFICIENT_BALANCE') {
      throw error;
    }
    if (error?.code === '23505') {
      throw new Error('DUPLICATE_REQUEST_ID');
    }
    console.error('Database query failed in createPendingWithdrawal:', error);
    throw new Error('Failed to submit withdrawal request.', { cause: error });
  }
}

export async function getUserWithdrawals(
  userUid: string
): Promise<SanitizedWithdrawalRecord[]> {
  try {
    const rows = await db
      .select()
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.userUid, userUid))
      .orderBy(desc(withdrawalRequests.createdAt));
    return rows.map((r) => sanitizeWithdrawalRow(r, false));
  } catch (error) {
    console.error('Database query failed in getUserWithdrawals:', error);
    return [];
  }
}

export async function verifyWithdrawalEmailReviewLink(params: {
  requestId: string;
  rawToken: string;
  action: 'approve' | 'reject';
}): Promise<{
  status: TokenCheckStatus;
  withdrawal: SanitizedWithdrawalRecord | null;
  expiresAt?: string | null;
}> {
  const cleanId = params.requestId.trim();
  if (!cleanId || !params.rawToken.trim()) {
    return { status: 'invalid_token', withdrawal: null };
  }

  const rows = await db
    .select()
    .from(withdrawalRequests)
    .where(eq(withdrawalRequests.requestCode, cleanId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return { status: 'not_found', withdrawal: null };
  }

  const candidateHash = hashApprovalToken(params.rawToken);
  const expectedHash =
    params.action === 'approve' ? row.approveTokenHash : row.rejectTokenHash;

  if (!constantTimeHashEqual(expectedHash, candidateHash)) {
    return { status: 'invalid_token', withdrawal: null };
  }

  const sanitized = sanitizeWithdrawalRow(row, false);

  if (row.tokenUsedAt !== null) {
    return {
      status: 'used',
      withdrawal: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  if (row.status !== 'pending') {
    return {
      status: 'already_processed',
      withdrawal: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  if (!row.tokenExpiresAt || row.tokenExpiresAt.getTime() <= Date.now()) {
    return {
      status: 'expired',
      withdrawal: sanitized,
      expiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    };
  }

  return {
    status: 'valid',
    withdrawal: sanitized,
    expiresAt: row.tokenExpiresAt.toISOString(),
  };
}

export async function confirmWithdrawalWithEmailToken(params: {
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
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.requestCode, cleanId))
      .limit(1);

    if (!existing) {
      throw new Error('WITHDRAWAL_NOT_FOUND');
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
      const [completed] = await tx
        .update(withdrawalRequests)
        .set({
          status: 'completed',
          processedBy: params.adminEmail,
          processedAt: now,
          tokenUsedAt: now,
          approveTokenHash: null,
          rejectTokenHash: null,
        })
        .where(
          and(
            eq(withdrawalRequests.id, existing.id),
            eq(withdrawalRequests.status, 'pending'),
            sql`${withdrawalRequests.tokenUsedAt} IS NULL`
          )
        )
        .returning();

      if (!completed) {
        throw new Error('ALREADY_PROCESSED');
      }

      await tx
        .insert(walletTransactions)
        .values({
          transactionId: `tx_${completed.requestCode}`,
          userId: completed.userId,
          userUid: completed.userUid,
          depositId: completed.requestCode,
          amount: completed.amount,
          type: 'withdrawal',
          paymentMethod: completed.method,
          approvedBy: params.adminEmail,
          status: 'completed',
          createdAt: now,
        })
        .onConflictDoNothing();

      await tx.insert(adminAuditLogs).values({
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'WITHDRAWAL_APPROVED_EMAIL_TOKEN',
        targetRequestId: completed.id,
        targetUserUid: completed.userUid,
        amount: completed.amount,
        details: `Email-token approved withdrawal ${completed.method} to ${completed.accountNumber} (BDT ${completed.amount}) for ${completed.username} (${completed.requestCode})`,
      });

      return {
        action: 'approve' as const,
        withdrawal: sanitizeWithdrawalRow(completed, true),
        refundedUser: null,
      };
    }

    // Rejection flow: mark rejected AND atomically refund reserved balance to user wallet
    const reason = (
      params.rejectionReason?.trim() || 'Withdrawal request could not be processed'
    ).slice(0, 200);

    const [rejected] = await tx
      .update(withdrawalRequests)
      .set({
        status: 'rejected',
        processedBy: params.adminEmail,
        rejectionReason: reason,
        processedAt: now,
        tokenUsedAt: now,
        approveTokenHash: null,
        rejectTokenHash: null,
      })
      .where(
        and(
          eq(withdrawalRequests.id, existing.id),
          eq(withdrawalRequests.status, 'pending'),
          sql`${withdrawalRequests.tokenUsedAt} IS NULL`
        )
      )
      .returning();

    if (!rejected) {
      throw new Error('ALREADY_PROCESSED');
    }

    const [refundedUser] = await tx
      .update(users)
      .set({
        balance: sql`${users.balance} + ${rejected.amount}`,
        updatedAt: now,
      })
      .where(eq(users.id, rejected.userId))
      .returning();

    await tx.insert(adminAuditLogs).values({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'WITHDRAWAL_REJECTED_REFUNDED_EMAIL_TOKEN',
      targetRequestId: rejected.id,
      targetUserUid: rejected.userUid,
      amount: rejected.amount,
      details: `Email-token rejected & refunded ${rejected.method} to ${rejected.accountNumber} (+BDT ${rejected.amount}): ${reason}`,
    });

    return {
      action: 'reject' as const,
      withdrawal: sanitizeWithdrawalRow(rejected, true),
      refundedUser,
    };
  });
}

export async function listAllWithdrawalsForAdmin(params?: {
  status?: string;
  search?: string;
}): Promise<SanitizedWithdrawalRecord[]> {
  try {
    const rows = await db
      .select()
      .from(withdrawalRequests)
      .orderBy(desc(withdrawalRequests.createdAt))
      .limit(300);

    const statusFilter = (params?.status || '').trim().toLowerCase();
    const search = (params?.search || '').trim().toLowerCase();

    return rows
      .filter((r) => {
        if (statusFilter && statusFilter !== 'all' && r.status.toLowerCase() !== statusFilter) {
          return false;
        }
        if (search) {
          const hay = `${r.requestCode} ${r.username} ${r.accountNumber} ${r.method} ${r.userUid}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .map((row) => sanitizeWithdrawalRow(row, false));
  } catch (error) {
    console.error('Database query failed in listAllWithdrawalsForAdmin:', error);
    return [];
  }
}

export async function processWithdrawalDecisionFromPanel(params: {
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
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.requestCode, cleanId))
      .limit(1);

    if (!existing) {
      throw new Error('WITHDRAWAL_NOT_FOUND');
    }
    if (existing.status !== 'pending') {
      throw new Error('ALREADY_PROCESSED');
    }

    const now = new Date();

    if (params.action === 'approve') {
      const [completed] = await tx
        .update(withdrawalRequests)
        .set({
          status: 'completed',
          processedBy: params.adminLabel,
          processedAt: now,
          tokenUsedAt: now,
          approveTokenHash: null,
          rejectTokenHash: null,
        })
        .where(and(eq(withdrawalRequests.id, existing.id), eq(withdrawalRequests.status, 'pending')))
        .returning();

      if (!completed) {
        throw new Error('ALREADY_PROCESSED');
      }

      await tx
        .insert(walletTransactions)
        .values({
          transactionId: `tx_${completed.requestCode}`,
          userId: completed.userId,
          userUid: completed.userUid,
          depositId: completed.requestCode,
          amount: completed.amount,
          type: 'withdrawal',
          paymentMethod: completed.method,
          approvedBy: params.adminLabel,
          status: 'completed',
          createdAt: now,
        })
        .onConflictDoNothing();

      await tx.insert(adminAuditLogs).values({
        adminUid: params.adminUid,
        adminEmail: params.adminLabel,
        action: 'WITHDRAWAL_APPROVED_ADMIN_PANEL',
        targetRequestId: completed.id,
        targetUserUid: completed.userUid,
        amount: completed.amount,
        details: `Admin panel approved withdrawal ${completed.method} to ${completed.accountNumber} (BDT ${completed.amount}) for ${completed.username} (${completed.requestCode})`,
      });

      return {
        action: 'approve' as const,
        withdrawal: sanitizeWithdrawalRow(completed, false),
        refundedUser: null,
      };
    }

    const reason = (
      params.rejectionReason?.trim() || 'Withdrawal request could not be processed'
    ).slice(0, 200);

    const [rejected] = await tx
      .update(withdrawalRequests)
      .set({
        status: 'rejected',
        processedBy: params.adminLabel,
        rejectionReason: reason,
        processedAt: now,
        tokenUsedAt: now,
        approveTokenHash: null,
        rejectTokenHash: null,
      })
      .where(and(eq(withdrawalRequests.id, existing.id), eq(withdrawalRequests.status, 'pending')))
      .returning();

    if (!rejected) {
      throw new Error('ALREADY_PROCESSED');
    }

    const [refundedUser] = await tx
      .update(users)
      .set({
        balance: sql`${users.balance} + ${rejected.amount}`,
        updatedAt: now,
      })
      .where(eq(users.id, rejected.userId))
      .returning();

    await tx.insert(adminAuditLogs).values({
      adminUid: params.adminUid,
      adminEmail: params.adminLabel,
      action: 'WITHDRAWAL_REJECTED_REFUNDED_ADMIN_PANEL',
      targetRequestId: rejected.id,
      targetUserUid: rejected.userUid,
      amount: rejected.amount,
      details: `Admin panel rejected & refunded ${rejected.method} to ${rejected.accountNumber} (+BDT ${rejected.amount}): ${reason}`,
    });

    return {
      action: 'reject' as const,
      withdrawal: sanitizeWithdrawalRow(rejected, false),
      refundedUser,
    };
  });
}
