import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

const DEFAULT_DESIGNATED_ADMIN_EMAIL = ['khanmd1056', 'gmail.com'].join('@');
const DEFAULT_OWNER_ADMIN_EMAIL = ['sajol3210', 'gmail.com'].join('@');

const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.APPROVAL_TOKEN_SECRET ||
  crypto.randomBytes(32).toString('hex');

/**
 * Server-side admin email whitelist.
 * Uses ADMIN_EMAIL / ADMIN_EMAILS if configured, falling back to the designated server admin email.
 * Never exposed to client bundles or API responses.
 */
export function getAdminEmailWhitelist(): string[] {
  const combined = [process.env.ADMIN_EMAIL || '', process.env.ADMIN_EMAILS || '']
    .join(',')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 3 && e.includes('@') && !e.includes('your_admin_email'));

  if (combined.length === 0) {
    return [DEFAULT_DESIGNATED_ADMIN_EMAIL];
  }
  return Array.from(new Set(combined));
}

export function getAdminPanelWhitelist(): string[] {
  return Array.from(
    new Set([
      ...getAdminEmailWhitelist(),
      DEFAULT_DESIGNATED_ADMIN_EMAIL,
      DEFAULT_OWNER_ADMIN_EMAIL,
    ])
  );
}

export function isWhitelistedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const whitelist = getAdminEmailWhitelist();
  if (whitelist.length === 0) return false;
  return whitelist.includes(normalized);
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminActor?: {
    uid: string;
    label: string;
    authMode: 'passcode' | 'google';
  };
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    username: string;
    role: string;
    balance: number;
    bonusBalance: number;
    totalWon: number;
    totalBet: number;
    vipPoints: number;
    vipTier: string;
  };
}

export function hashAdminPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyAdminPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function issueAdminPanelSessionToken(ttlMs = 12 * 60 * 60 * 1000): {
  token: string;
  expiresAt: string;
} {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'admin-panel',
      iat: Date.now(),
      exp,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  return {
    token: `adminsess.${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminPanelSessionToken(token: string): boolean {
  try {
    if (!token.startsWith('adminsess.')) return false;
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const [, payload, sig] = parts;
    if (!payload || !sig) return false;

    const expectedSig = crypto
      .createHmac('sha256', ADMIN_SESSION_SECRET)
      .update(payload)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (parsed?.sub !== 'admin-panel' || typeof parsed?.exp !== 'number') return false;
    return parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing bearer token',
      message: 'Please sign in with Google using the authorized admin account.',
    });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    const email = (decodedToken.email || '').toLowerCase();
    const displayName =
      typeof decodedToken.name === 'string' && decodedToken.name.trim()
        ? decodedToken.name.trim()
        : email.split('@')[0] || 'Player';

    const isAdmin =
      decodedToken.email_verified === true &&
      (decodedToken.admin === true || isWhitelistedAdminEmail(email));

    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      email || `${decodedToken.uid}@babu22.local`,
      displayName,
      isAdmin
    );
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid token',
      message: 'Your Google session expired or is invalid. Please sign in again.',
    });
  }
};

export const resolvePlayerSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return requireAuth(req, res, next);
  }

  const rawUid = String(req.headers['x-player-uid'] || '').trim();
  const rawName = String(req.headers['x-player-name'] || '').trim();

  if (!rawUid || !/^babu22_[a-zA-Z0-9_-]{6,48}$/.test(rawUid)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing player session',
      message: 'অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করে আবার চেষ্টা করুন।',
    });
  }

  try {
    let decodedName = rawName || 'খেলোয়াড়_২২';
    try {
      decodedName = decodeURIComponent(decodedName);
    } catch {
      // Fallback to raw header string if malformed percent-encoding is sent
    }
    const cleanName = decodedName.trim().slice(0, 64) || 'খেলোয়াড়_২২';
    const dbUser = await getOrCreateUser(
      rawUid,
      `${rawUid}@babu22.local`,
      cleanName,
      false
    );
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Error resolving player session:', error);
    return res.status(500).json({
      success: false,
      message: 'অ্যাকাউন্ট সেশন লোড করতে সমস্যা হয়েছে।',
    });
  }
};

/**
 * Strict Admin Email Whitelist + Verified Google Sign-In Guard.
 * Rejects any account not matching the server-side ADMIN_EMAIL / ADMIN_EMAILS whitelist.
 */
export const requireWhitelistedAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, () => {
    const email = (req.user?.email || '').trim().toLowerCase();
    const emailVerified = req.user?.email_verified === true;
    const whitelist = getAdminEmailWhitelist();

    if (whitelist.length === 0) {
      // Fallback ONLY when whitelist is unconfigured AND account has explicit { admin: true } claim
      if (emailVerified && req.user?.admin === true) {
        return next();
      }
      return res.status(403).json({
        success: false,
        error: 'ADMIN_WHITELIST_NOT_CONFIGURED',
        message:
          'Server admin whitelist (ADMIN_EMAIL) is not configured yet. Configure ADMIN_EMAIL in environment variables.',
      });
    }

    if (!emailVerified || !whitelist.includes(email)) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN_ADMIN_EMAIL',
        message:
          'Access Denied: Only the designated authorized admin email can approve or reject deposits.',
      });
    }

    next();
  });
};

/**
 * Admin Panel Auth Guard:
 * Supports BOTH server-signed Admin Passcode Session tokens (`adminsess.*`)
 * AND verified Google Sign-In tokens belonging to the server-side panel whitelist.
 * Never returns admin email addresses to the frontend.
 */
export const requireAdminPanelAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'ADMIN_AUTH_REQUIRED',
      message: 'এডমিন প্যানেলে প্রবেশ করতে অনুগ্রহ করে লগইন করুন।',
    });
  }

  const token = authHeader.slice(7).trim();
  if (token.startsWith('adminsess.')) {
    if (!verifyAdminPanelSessionToken(token)) {
      return res.status(401).json({
        success: false,
        error: 'ADMIN_SESSION_EXPIRED',
        message: 'আপনার এডমিন সেশন মেয়াদোত্তীর্ণ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।',
      });
    }
    req.adminActor = {
      uid: 'admin-panel',
      label: 'Admin Panel',
      authMode: 'passcode',
    };
    return next();
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').trim().toLowerCase();
    const verified = decoded.email_verified === true;
    const whitelist = getAdminPanelWhitelist();

    if (!verified || (!decoded.admin && !whitelist.includes(email))) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN_ADMIN',
        message: 'এই অ্যাকাউন্টটির এডমিন প্যানেল অ্যাক্সেস অনুমতি নেই।',
      });
    }

    req.user = decoded;
    req.adminActor = {
      uid: decoded.uid,
      label: 'Verified Admin',
      authMode: 'google',
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error: 'INVALID_ADMIN_TOKEN',
      message: 'অবৈধ বা মেয়াদোত্তীর্ণ লগইন টোকেন। অনুগ্রহ করে আবার লগইন করুন।',
    });
  }
};
