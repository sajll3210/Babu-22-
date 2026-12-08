import crypto from 'crypto';

export const APPROVAL_TOKEN_TTL_MINUTES = 30;
export const APPROVAL_TOKEN_TTL_MS = APPROVAL_TOKEN_TTL_MINUTES * 60 * 1000;

export interface ApprovalTokenPair {
  approveToken: string;
  rejectToken: string;
  approveTokenHash: string;
  rejectTokenHash: string;
  expiresAt: Date;
}

/**
 * Generates a pair of cryptographically secure, single-use random tokens
 * (one for APPROVE DEPOSIT, one for REJECT DEPOSIT) and returns both raw tokens
 * (for the outbound admin email only) and their SHA-256 hashes (for DB storage).
 */
export function generateApprovalTokenPair(ttlMs: number = APPROVAL_TOKEN_TTL_MS): ApprovalTokenPair {
  const approveToken = crypto.randomBytes(32).toString('hex');
  const rejectToken = crypto.randomBytes(32).toString('hex');

  return {
    approveToken,
    rejectToken,
    approveTokenHash: hashApprovalToken(approveToken),
    rejectTokenHash: hashApprovalToken(rejectToken),
    expiresAt: new Date(Date.now() + ttlMs),
  };
}

/**
 * Computes the SHA-256 hex digest of a raw approval/rejection token.
 * Only hashes are stored in PostgreSQL and Firestore.
 */
export function hashApprovalToken(rawToken: string): string {
  return crypto
    .createHash('sha256')
    .update(String(rawToken || '').trim())
    .digest('hex');
}

/**
 * Constant-time hex string equality check to prevent timing side-channel attacks.
 */
export function constantTimeHashEqual(expectedHash?: string | null, actualHash?: string | null): boolean {
  if (!expectedHash || !actualHash) return false;
  if (expectedHash.length !== actualHash.length) return false;
  try {
    const a = Buffer.from(expectedHash, 'hex');
    const b = Buffer.from(actualHash, 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
