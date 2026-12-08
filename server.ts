import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';
import { adminDb } from './src/lib/firebase-admin.ts';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  hashAdminPasscode,
  issueAdminPanelSessionToken,
  requireAdminPanelAuth,
  requireWhitelistedAdmin,
  resolvePlayerSession,
  verifyAdminPasscodeHash,
} from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { adjustUserBalanceAndPoints, listAllUsers } from './src/db/users.ts';
import { db } from './src/db/index.ts';
import { adminAuditLogs } from './src/db/schema.ts';
import {
  confirmDepositWithEmailToken,
  createPendingDeposit,
  getUserDeposits,
  getUserWalletTransactions,
  listAllDepositsForAdmin,
  processDepositDecisionFromPanel,
  verifyEmailReviewLink,
} from './src/db/deposits.ts';
import {
  confirmWithdrawalWithEmailToken,
  createPendingWithdrawal,
  getUserWithdrawals,
  listAllWithdrawalsForAdmin,
  processWithdrawalDecisionFromPanel,
  verifyWithdrawalEmailReviewLink,
} from './src/db/withdrawals.ts';
import {
  createAppCategory,
  createProduct,
  deleteAppCategory,
  deleteProduct,
  getActiveAppCategories,
  getAdminPasscodeHash,
  getAllAppCategories,
  getAllAppSections,
  getPersistedPaymentSettings,
  listActiveProducts,
  listAllProductsAdmin,
  restoreDefaultAppCategories,
  restoreDefaultCatalogProducts,
  savePersistedPaymentSettings,
  setAdminPasscodeHash,
  updateAppCategory,
  updateAppSection,
  updateProduct,
} from './src/db/products.ts';
import {
  getAllFeatureConfigs,
  isValidFeatureKey,
  restoreDefaultFeatureConfig,
  saveFeatureConfig,
  syncFeatureFlagFromSection,
} from './src/db/features.ts';
import {
  sendAdminDepositNotification,
  sendAdminWithdrawalNotification,
  sendUserDepositDecisionEmail,
  sendUserWithdrawalDecisionEmail,
} from './src/lib/email.ts';
import {
  syncApprovedDepositToFirestore,
  syncApprovedWithdrawalToFirestore,
  syncPendingDepositToFirestore,
  syncPendingWithdrawalToFirestore,
  syncRejectedDepositToFirestore,
  syncRejectedWithdrawalToFirestore,
  uploadScreenshotBufferToStorage,
} from './src/lib/firestore-deposits.ts';
import { generateApprovalTokenPair } from './src/lib/tokens.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getAdminDb = () => adminDb;

const app = express();

function resolveTrustProxySetting(): boolean | number {
  const raw = (process.env.TRUST_PROXY || '').trim().toLowerCase();
  if (raw === 'false' || raw === '0' || raw === 'off') return false;
  if (/^\d+$/.test(raw)) {
    const hops = Number(raw);
    if (hops > 0 && hops <= 10) return hops;
  }
  return true;
}

app.disable('x-powered-by');
app.set('trust proxy', resolveTrustProxySetting());
app.use(express.json({ limit: '8mb' }));

// Ensure safe local upload directories
const UPLOADS_SCREENSHOT_DIR = path.resolve(__dirname, 'uploads', 'screenshots');
if (!fs.existsSync(UPLOADS_SCREENSHOT_DIR)) {
  fs.mkdirSync(UPLOADS_SCREENSHOT_DIR, { recursive: true });
}

const UPLOADS_PRODUCTS_DIR = path.resolve(__dirname, 'uploads', 'products');
if (!fs.existsSync(UPLOADS_PRODUCTS_DIR)) {
  fs.mkdirSync(UPLOADS_PRODUCTS_DIR, { recursive: true });
}

// Serve uploaded payment screenshots safely with strict boundary check
app.get('/uploads/screenshots/:filename', (req: Request, res: Response) => {
  const filename = String(req.params.filename || '').trim();
  if (!/^[a-zA-Z0-9._-]{4,120}$/.test(filename)) {
    return res.status(400).send('Invalid file name');
  }
  const filePath = path.resolve(UPLOADS_SCREENSHOT_DIR, filename);
  if (!filePath.startsWith(UPLOADS_SCREENSHOT_DIR + path.sep) || !fs.existsSync(filePath)) {
    return res.status(404).send('Screenshot not found');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(filePath);
});

// Serve uploaded product cover images safely with strict boundary check
app.get('/uploads/products/:filename', (req: Request, res: Response) => {
  const filename = String(req.params.filename || '').trim();
  if (!/^[a-zA-Z0-9._-]{4,120}$/.test(filename)) {
    return res.status(400).send('Invalid file name');
  }
  const filePath = path.resolve(UPLOADS_PRODUCTS_DIR, filename);
  if (!filePath.startsWith(UPLOADS_PRODUCTS_DIR + path.sep) || !fs.existsSync(filePath)) {
    return res.status(404).send('Image not found');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(filePath);
});

const fallbackStore = {
  settings: {
    bkashNumber: '01889-421782',
    nagadNumber: '01712-984321',
    rocketNumber: '01911-345678-9',
    upayNumber: '01622-778899',
    minDeposit: 200,
    maxDeposit: 50000,
    minWithdrawal: 500,
    maxWithdrawal: 25000,
    maintenanceMode: false,
    announcement:
      'স্বাগতম Babu22 ক্যাসিনো ও স্পোর্টসবুকে! বিকাশ ও নগদে ১ মিনিটে ইনস্ট্যান্ট ডিপোজিট ও নিরাপদ উত্তোলন।',
    updatedAt: new Date().toISOString(),
  },
};

function parseFirestoreDoc(doc: any): Record<string, any> {
  if (!doc || !doc.fields) return {};
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(doc.fields as Record<string, any>)) {
    if ('stringValue' in val) result[key] = val.stringValue;
    else if ('integerValue' in val) result[key] = Number(val.integerValue);
    else if ('doubleValue' in val) result[key] = Number(val.doubleValue);
    else if ('booleanValue' in val) result[key] = Boolean(val.booleanValue);
    else if ('nullValue' in val) result[key] = null;
    else if ('mapValue' in val) result[key] = parseFirestoreDoc(val.mapValue);
    else result[key] = val;
  }
  return result;
}

async function fetchLiveFirestoreSettings(): Promise<Record<string, any> | null> {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/app_settings/global?key=${firebaseConfig.apiKey}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const parsed = parseFirestoreDoc(data);
      if (parsed && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fail silently, fallbackStore will be used
  }
  return null;
}

const SAFE_HOST_RE = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

function extractFirstHeaderValue(val: string | string[] | undefined): string {
  if (!val) return '';
  const first = Array.isArray(val) ? val[0] : val;
  return String(first).split(',')[0].trim();
}

function normalizeOriginCandidate(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === 'MY_APP_URL' || trimmed.includes('YOUR_')) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function getConfiguredPublicOrigins(): string[] {
  const origins = new Set<string>();
  const appOrigin = normalizeOriginCandidate(process.env.APP_URL);
  if (appOrigin) origins.add(appOrigin);

  const customDomainRaw = (process.env.CUSTOM_DOMAIN || '').trim();
  const customOrigin = normalizeOriginCandidate(customDomainRaw);
  if (customOrigin) {
    origins.add(customOrigin);
    try {
      const parsed = new URL(customOrigin);
      if (parsed.hostname.startsWith('www.')) {
        origins.add(`${parsed.protocol}//${parsed.hostname.slice(4)}${parsed.port ? `:${parsed.port}` : ''}`);
      } else if (!parsed.hostname.includes('localhost')) {
        origins.add(`${parsed.protocol}//www.${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}`);
      }
    } catch {
      // Ignore malformed optional domain
    }
  }

  const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => normalizeOriginCandidate(item))
    .filter((item): item is string => Boolean(item));
  extraOrigins.forEach((origin) => origins.add(origin));

  return Array.from(origins);
}

function isAllowedCorsOrigin(originHeader: string, req: Request): boolean {
  try {
    const parsed = new URL(originHeader);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;

    const configured = getConfiguredPublicOrigins();
    if (configured.includes(parsed.origin)) return true;

    const reqHost =
      extractFirstHeaderValue(req.headers['x-forwarded-host']) ||
      extractFirstHeaderValue(req.headers.host);
    if (reqHost && SAFE_HOST_RE.test(reqHost) && parsed.host.toLowerCase() === reqHost.toLowerCase()) {
      return true;
    }

    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.run.app')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getClientIp(req: Request): string {
  const cfIp = extractFirstHeaderValue(req.headers['cf-connecting-ip']);
  if (cfIp && /^[0-9a-fA-F:.]{3,45}$/.test(cfIp)) {
    return cfIp;
  }
  return req.ip || 'unknown';
}

function getBaseUrl(req: Request): string {
  const appOrigin = normalizeOriginCandidate(process.env.APP_URL);
  if (appOrigin) return appOrigin;

  const customOrigin = normalizeOriginCandidate(process.env.CUSTOM_DOMAIN);
  if (customOrigin) return customOrigin;

  const rawProto = extractFirstHeaderValue(req.headers['x-forwarded-proto']) || req.protocol || 'https';
  const proto = rawProto.toLowerCase() === 'http' ? 'http' : 'https';

  const rawHost =
    extractFirstHeaderValue(req.headers['x-forwarded-host']) ||
    extractFirstHeaderValue(req.headers.host) ||
    'localhost:3000';
  const host = SAFE_HOST_RE.test(rawHost) ? rawHost : 'localhost:3000';

  return `${proto}://${host}`.replace(/\/+$/, '');
}

// Proxy, Custom Domain, Security & Cloudflare Edge Cache-Control Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.path.startsWith('/api/')) {
    // Prevent Cloudflare / CDN proxies from caching live wallet, session, or admin responses
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vary', 'Origin');

    const originHeader = req.headers.origin;
    if (typeof originHeader === 'string' && originHeader.trim()) {
      if (isAllowedCorsOrigin(originHeader.trim(), req)) {
        res.setHeader('Access-Control-Allow-Origin', originHeader.trim());
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, X-Player-Uid, X-Player-Name, X-Requested-With'
        );
      } else if (req.method === 'OPTIONS') {
        return res.status(403).json({ success: false, error: 'Origin not allowed' });
      }
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
  }

  return next();
});

async function getLatestPaymentSettings() {
  try {
    const pgSettings = await getPersistedPaymentSettings();
    if (pgSettings) {
      fallbackStore.settings = { ...fallbackStore.settings, ...pgSettings };
      return fallbackStore.settings;
    }

    const liveSettings = await fetchLiveFirestoreSettings();
    if (liveSettings) {
      fallbackStore.settings = { ...fallbackStore.settings, ...liveSettings };
      return fallbackStore.settings;
    }

    const db = getAdminDb();
    if (db) {
      const doc = await db.collection('app_settings').doc('global').get();
      if (doc.exists) {
        fallbackStore.settings = { ...fallbackStore.settings, ...doc.data() };
        return fallbackStore.settings;
      }
    }
  } catch {
    // Graceful fallback to cached store
  }
  return fallbackStore.settings;
}

// -------------------------------------------------------------
// 1. PUBLIC APP SETTINGS & LIVE PRODUCTS CATALOG API
// -------------------------------------------------------------
app.get('/api/settings', async (_req: Request, res: Response) => {
  const settings = await getLatestPaymentSettings();
  return res.json({ success: true, settings });
});

app.get('/api/products', async (_req: Request, res: Response) => {
  try {
    const items = await listActiveProducts();
    return res.json({ success: true, products: items });
  } catch (err: any) {
    console.error('[Public Products Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'প্রডাক্ট তালিকা লোড করতে সমস্যা হয়েছে।',
    });
  }
});

app.get('/api/catalog-config', async (_req: Request, res: Response) => {
  try {
    const [categories, sections, features] = await Promise.all([
      getActiveAppCategories(),
      getAllAppSections(),
      getAllFeatureConfigs(),
    ]);
    return res.json({ success: true, categories, sections, features });
  } catch (err: any) {
    console.error('[Public Catalog Config Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'ক্যাটাগরি কনফিগারেশন লোড করতে সমস্যা হয়েছে।',
    });
  }
});

app.get('/api/features', async (_req: Request, res: Response) => {
  try {
    const features = await getAllFeatureConfigs();
    return res.json({ success: true, features });
  } catch (err: any) {
    console.error('[Public Features Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'ফিচার কনফিগারেশন লোড করতে সমস্যা হয়েছে।',
    });
  }
});

// -------------------------------------------------------------
// 2. PLAYER PROFILE & WALLET SYNC (PostgreSQL)
// -------------------------------------------------------------
app.get('/api/me', resolvePlayerSession, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const [deposits, withdrawals, walletTx] = await Promise.all([
      getUserDeposits(dbUser.uid),
      getUserWithdrawals(dbUser.uid),
      getUserWalletTransactions(dbUser.uid),
    ]);

    const transactions =
      walletTx.length > 0
        ? walletTx.map((tx) => ({
            transactionId: tx.transactionId,
            userId: tx.userUid,
            amount: tx.amount,
            type: tx.type,
            paymentMethod: tx.paymentMethod,
            requestId: tx.depositId,
            status: tx.status,
            createdAt: tx.createdAt,
          }))
        : deposits
            .filter((d) => d.status === 'approved')
            .map((d) => ({
              transactionId: d.trxId,
              userId: d.userUid,
              amount: d.amount,
              type: 'deposit',
              paymentMethod: d.method,
              requestId: d.requestCode,
              status: d.status,
              createdAt: d.reviewedAt || d.createdAt,
            }));

    return res.json({
      success: true,
      user: {
        ...dbUser,
        name: dbUser.username,
      },
      deposits,
      withdrawals,
      transactions,
    });
  } catch (error: any) {
    console.error('Failed to load user profile:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'প্রোফাইল লোড করতে সমস্যা হয়েছে।',
    });
  }
});

app.post('/api/wallet/sync', resolvePlayerSession, async (req: AuthRequest, res: Response) => {
  try {
    const rawDelta = req.body?.deltaAmount ?? 0;
    const rawVip = req.body?.vipPointsDelta ?? 0;
    const deltaAmount = Number(rawDelta);
    const vipPointsDelta = Number(rawVip);

    if (
      !Number.isFinite(deltaAmount) ||
      !Number.isFinite(vipPointsDelta) ||
      Math.abs(deltaAmount) > 10_000_000 ||
      Math.abs(vipPointsDelta) > 1_000_000
    ) {
      return res.status(400).json({ success: false, message: 'অবৈধ ব্যালেন্স মান।' });
    }

    const updatedUser = await adjustUserBalanceAndPoints(
      req.dbUser!.uid,
      deltaAmount,
      Math.max(0, Math.round(vipPointsDelta))
    );

    return res.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error('Failed to sync wallet:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'ওয়ালেট সিঙ্ক ব্যর্থ হয়েছে।',
    });
  }
});

// -------------------------------------------------------------
// 3. PAYMENT SCREENSHOT UPLOAD & PENDING DEPOSIT REQUEST API
// -------------------------------------------------------------
app.post(
  '/api/deposit/upload-screenshot',
  resolvePlayerSession,
  async (req: AuthRequest, res: Response) => {
    try {
      const dataUrl = String(req.body?.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        return res.status(400).json({
          success: false,
          message: 'শুধুমাত্র বৈধ PNG, JPG, WEBP বা GIF পেমেন্ট স্ক্রিনশট আপলোড করুন।',
        });
      }

      const contentType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');

      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'স্ক্রিনশটের সাইজ অবশ্যই ৫ মেগাবাইটের কম হতে হবে।',
        });
      }

      const ext =
        contentType === 'image/png'
          ? 'png'
          : contentType === 'image/webp'
          ? 'webp'
          : contentType === 'image/gif'
          ? 'gif'
          : 'jpg';
      const uniqueName = `ss_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;

      const storageUrl = await uploadScreenshotBufferToStorage({
        buffer,
        contentType,
        userId: req.dbUser!.uid,
        fileName: uniqueName,
      });

      if (storageUrl) {
        return res.json({ success: true, screenshotUrl: storageUrl, storage: 'firebase' });
      }

      const targetPath = path.join(UPLOADS_SCREENSHOT_DIR, uniqueName);
      fs.writeFileSync(targetPath, buffer);
      const localUrl = `/uploads/screenshots/${uniqueName}`;
      return res.json({ success: true, screenshotUrl: localUrl, storage: 'server' });
    } catch (error: any) {
      console.error('[Screenshot Upload Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'পেমেন্ট স্ক্রিনশট আপলোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post('/api/deposit/request', resolvePlayerSession, async (req: AuthRequest, res: Response) => {
  const rawMethod = req.body?.paymentMethod || req.body?.method || 'bkash';
  const method = String(rawMethod).trim().toLowerCase();
  const amount = req.body?.amount;
  const senderNumber = String(req.body?.senderNumber || '').trim();
  const rawTrx = req.body?.transactionId || req.body?.trxId || '';
  const screenshotUrl = String(req.body?.screenshotUrl || '').trim();
  const dbUser = req.dbUser!;

  if (!['bkash', 'nagad', 'rocket', 'upay'].includes(method)) {
    return res.status(400).json({
      success: false,
      message: 'অনুগ্রহ করে সঠিক পেমেন্ট মেথড (bKash / Nagad / Rocket) বেছে নিন!',
    });
  }

  if (!amount || !rawTrx) {
    return res.status(400).json({
      success: false,
      message: 'অনুগ্রহ করে Amount এবং Transaction ID সঠিকভাবে পূরণ করুন!',
    });
  }

  const numAmount = Number(amount);
  const currentSettings = await getLatestPaymentSettings();
  const minDeposit = currentSettings.minDeposit || 200;
  const maxDeposit = currentSettings.maxDeposit || 50000;

  if (!Number.isFinite(numAmount) || numAmount < minDeposit) {
    return res.status(400).json({
      success: false,
      message: `নূন্যতম ডিপোজিট ৳${minDeposit}!`,
    });
  }
  if (numAmount > maxDeposit) {
    return res.status(400).json({
      success: false,
      message: `সর্বোচ্চ ডিপোজিট ৳${maxDeposit}!`,
    });
  }

  if (!/^01[3-9]\d{8}$/.test(senderNumber)) {
    return res.status(400).json({
      success: false,
      message: 'সঠিক ১১ ডিজিটের প্রেরক মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)!',
    });
  }

  const cleanTrx = String(rawTrx).trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleanTrx.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'লেনদেনের সঠিক ট্রানজেকশন আইডি (Transaction ID) দিন (নূন্যতম ৬ অক্ষর)!',
    });
  }

  if (
    !screenshotUrl ||
    (!screenshotUrl.startsWith('https://') &&
      !screenshotUrl.startsWith('http://') &&
      !screenshotUrl.startsWith('/uploads/screenshots/'))
  ) {
    return res.status(400).json({
      success: false,
      message: 'অনুগ্রহ করে পেমেন্ট স্ক্রিনশট আপলোড করুন!',
    });
  }

  try {
    const tokenPair = generateApprovalTokenPair();

    const rawRequestCode = String(req.body?.requestCode || '').trim();
    const deposit = await createPendingDeposit({
      requestCode: rawRequestCode || undefined,
      userId: dbUser.id,
      userUid: dbUser.uid,
      userEmail: dbUser.email,
      username: dbUser.username,
      method,
      amount: numAmount,
      senderNumber,
      trxId: cleanTrx,
      screenshotUrl,
      approveTokenHash: tokenPair.approveTokenHash,
      rejectTokenHash: tokenPair.rejectTokenHash,
      tokenExpiresAt: tokenPair.expiresAt,
    });

    const firestoreSync = await syncPendingDepositToFirestore({
      requestId: deposit.requestCode,
      userId: dbUser.uid,
      name: dbUser.username,
      userEmail: dbUser.email,
      amount: numAmount,
      paymentMethod: method,
      senderNumber,
      transactionId: cleanTrx,
      screenshotUrl,
      approveTokenHash: tokenPair.approveTokenHash,
      rejectTokenHash: tokenPair.rejectTokenHash,
      tokenExpiresAt: tokenPair.expiresAt,
    });

    const baseUrl = getBaseUrl(req);
    const fullScreenshotUrl = screenshotUrl.startsWith('/')
      ? `${baseUrl}${screenshotUrl}`
      : screenshotUrl;

    const approveUrl = `${baseUrl}/admin/review?type=deposit&action=approve&requestId=${encodeURIComponent(
      deposit.requestCode
    )}&token=${encodeURIComponent(tokenPair.approveToken)}`;
    const rejectUrl = `${baseUrl}/admin/review?type=deposit&action=reject&requestId=${encodeURIComponent(
      deposit.requestCode
    )}&token=${encodeURIComponent(tokenPair.rejectToken)}`;

    const emailResult = await sendAdminDepositNotification({
      requestId: deposit.requestCode,
      username: dbUser.username,
      userId: dbUser.uid,
      userEmail: dbUser.email,
      amount: numAmount,
      paymentMethod: method,
      senderNumber,
      transactionId: cleanTrx,
      screenshotUrl: fullScreenshotUrl,
      createdAtIso: new Date(deposit.createdAt).toISOString(),
      approveUrl,
      rejectUrl,
      expiresAtIso: tokenPair.expiresAt.toISOString(),
    });

    return res.json({
      success: true,
      message:
        'আপনার ডিপোজিট রিকোয়েস্ট "Pending" হিসেবে সেভ হয়েছে! অনুমোদনের পর আপনার ব্যালেন্স আপডেট হবে।',
      deposit,
      firestoreSynced: firestoreSync.synced,
      emailNotification: {
        sent: emailResult.sent,
        configured: emailResult.configured,
      },
    });
  } catch (err: any) {
    if (err?.message === 'DUPLICATE_REQUEST_ID') {
      return res.status(409).json({
        success: false,
        error: 'DUPLICATE_REQUEST_ID',
        message: 'এই ডিপোজিট রিকোয়েস্টটি ইতিমধ্যেই জমা হয়েছে। অনুগ্রহ করে নতুন ডিপোজিট শুরু করুন।',
      });
    }
    if (err?.message === 'DUPLICATE_TRX_ID') {
      return res.status(400).json({
        success: false,
        error: 'DUPLICATE_TRX_ID',
        message: `এই Transaction ID (${cleanTrx}) ইতিপূর্বে ব্যবহার করা হয়েছে! প্রতিটি TrxID শুধুমাত্র একবার ব্যবহার করা যাবে।`,
      });
    }
    console.error('[Deposit Request Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'ডিপোজিট রিকোয়েস্ট সেভ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    });
  }
});

app.get('/api/deposits/my', resolvePlayerSession, async (req: AuthRequest, res: Response) => {
  try {
    const deposits = await getUserDeposits(req.dbUser!.uid);
    return res.json({ success: true, deposits });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || 'ডিপোজিট তালিকা লোড করতে ব্যর্থ।',
    });
  }
});

// -------------------------------------------------------------
// 4. WITHDRAWAL REQUEST API (DB + Firestore + Admin Email Notification)
// -------------------------------------------------------------
app.post('/api/withdraw/request', resolvePlayerSession, async (req: AuthRequest, res: Response) => {
  const rawMethod = req.body?.method || req.body?.paymentMethod || 'bkash';
  const method = String(rawMethod).trim().toLowerCase();
  const numAmount = Number(req.body?.amount);
  const accountNumber = String(req.body?.accountNumber || '').trim().replace(/[\s-]/g, '');
  const dbUser = req.dbUser!;

  if (!['bkash', 'nagad', 'rocket', 'upay'].includes(method)) {
    return res.status(400).json({
      success: false,
      message: 'অনুগ্রহ করে সঠিক পেআউট মেথড (bKash / Nagad / Rocket) বেছে নিন!',
    });
  }

  const currentSettings = await getLatestPaymentSettings();
  const minWithdrawal = currentSettings.minWithdrawal || 500;
  const maxWithdrawal = currentSettings.maxWithdrawal || 25000;

  if (!Number.isFinite(numAmount) || numAmount < minWithdrawal) {
    return res.status(400).json({
      success: false,
      message: `নূন্যতম উত্তোলন ৳${minWithdrawal}!`,
    });
  }
  if (numAmount > maxWithdrawal) {
    return res.status(400).json({
      success: false,
      message: `সর্বোচ্চ উত্তোলন ৳${maxWithdrawal}!`,
    });
  }
  if (!/^01[3-9]\d{8}$/.test(accountNumber)) {
    return res.status(400).json({
      success: false,
      message: 'সঠিক ১১ ডিজিটের ব্যক্তিগত মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)!',
    });
  }

  try {
    const tokenPair = generateApprovalTokenPair();

    const rawRequestCode = String(req.body?.requestCode || '').trim();
    const { withdrawal, newBalance } = await createPendingWithdrawal({
      requestCode: rawRequestCode || undefined,
      userId: dbUser.id,
      userUid: dbUser.uid,
      userEmail: dbUser.email,
      username: dbUser.username,
      method,
      amount: numAmount,
      accountNumber,
      approveTokenHash: tokenPair.approveTokenHash,
      rejectTokenHash: tokenPair.rejectTokenHash,
      tokenExpiresAt: tokenPair.expiresAt,
    });

    await syncPendingWithdrawalToFirestore({
      requestId: withdrawal.requestCode,
      userId: dbUser.uid,
      name: dbUser.username,
      userEmail: dbUser.email,
      amount: numAmount,
      paymentMethod: method,
      accountNumber,
      approveTokenHash: tokenPair.approveTokenHash,
      rejectTokenHash: tokenPair.rejectTokenHash,
      tokenExpiresAt: tokenPair.expiresAt,
    });

    const baseUrl = getBaseUrl(req);
    const approveUrl = `${baseUrl}/admin/review?type=withdraw&action=approve&requestId=${encodeURIComponent(
      withdrawal.requestCode
    )}&token=${encodeURIComponent(tokenPair.approveToken)}`;
    const rejectUrl = `${baseUrl}/admin/review?type=withdraw&action=reject&requestId=${encodeURIComponent(
      withdrawal.requestCode
    )}&token=${encodeURIComponent(tokenPair.rejectToken)}`;

    const emailResult = await sendAdminWithdrawalNotification({
      requestId: withdrawal.requestCode,
      username: dbUser.username,
      userId: dbUser.uid,
      userEmail: dbUser.email,
      amount: numAmount,
      paymentMethod: method,
      accountNumber,
      createdAtIso: new Date(withdrawal.createdAt).toISOString(),
      approveUrl,
      rejectUrl,
      expiresAtIso: tokenPair.expiresAt.toISOString(),
    });

    return res.json({
      success: true,
      message: 'উত্তোলন আবেদন জমা হয়েছে (প্রক্রিয়াধীন)।',
      withdrawal,
      newBalance,
      emailNotification: {
        sent: emailResult.sent,
        configured: emailResult.configured,
      },
    });
  } catch (err: any) {
    if (err?.message === 'DUPLICATE_REQUEST_ID') {
      return res.status(409).json({
        success: false,
        error: 'DUPLICATE_REQUEST_ID',
        message: 'এই উত্তোলন আবেদনটি ইতিমধ্যেই জমা হয়েছে। অনুগ্রহ করে পেজ রিফ্রেশ বা নতুন আবেদন করুন।',
      });
    }
    if (err?.message === 'INSUFFICIENT_BALANCE') {
      return res.status(400).json({
        success: false,
        message: 'আপনার অ্যাকাউন্টে পর্যাপ্ত উত্তোলনযোগ্য ব্যালেন্স নেই!',
      });
    }
    console.error('[Withdrawal Request Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'উত্তোলন আবেদন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    });
  }
});

// -------------------------------------------------------------
// 5. EMAIL-ONLY STANDALONE CONFIRMATION API (Deposit & Withdrawal)
// -------------------------------------------------------------
app.get(
  '/api/admin/email-review',
  requireWhitelistedAdmin,
  async (req: AuthRequest, res: Response) => {
    const requestType =
      String(req.query.type || 'deposit').trim().toLowerCase() === 'withdraw'
        ? 'withdraw'
        : 'deposit';
    const requestId = String(req.query.requestId || '').trim();
    const rawToken = String(req.query.token || '').trim();
    const action = String(req.query.action || '').trim().toLowerCase();

    if (!requestId || !rawToken || (action !== 'approve' && action !== 'reject')) {
      return res.status(400).json({
        success: false,
        tokenStatus: 'invalid_token',
        message: 'Invalid or incomplete approval link parameters.',
      });
    }

    try {
      if (requestType === 'withdraw') {
        const check = await verifyWithdrawalEmailReviewLink({
          requestId,
          rawToken,
          action,
        });

        if (check.status === 'not_found' || check.status === 'invalid_token') {
          return res.status(404).json({
            success: false,
            tokenStatus: check.status,
            message: 'This approval link is invalid or does not match any withdrawal request.',
          });
        }
        if (check.status === 'expired') {
          return res.status(410).json({
            success: false,
            tokenStatus: 'expired',
            message: 'This single-use approval token has expired (30-minute limit exceeded).',
            requestType: 'withdraw',
            record: check.withdrawal,
            expiresAt: check.expiresAt,
          });
        }
        if (check.status === 'used' || check.status === 'already_processed') {
          return res.status(409).json({
            success: false,
            tokenStatus: check.status,
            message: `This withdrawal request has already been processed (${check.withdrawal?.status?.toUpperCase()}) and the token is invalidated.`,
            requestType: 'withdraw',
            record: check.withdrawal,
          });
        }

        return res.json({
          success: true,
          tokenStatus: 'valid',
          requestType: 'withdraw',
          action,
          record: check.withdrawal,
          expiresAt: check.expiresAt,
        });
      }

      const check = await verifyEmailReviewLink({
        requestId,
        rawToken,
        action,
      });

      if (check.status === 'not_found' || check.status === 'invalid_token') {
        return res.status(404).json({
          success: false,
          tokenStatus: check.status,
          message: 'This approval link is invalid or does not match any deposit request.',
        });
      }

      if (check.status === 'expired') {
        return res.status(410).json({
          success: false,
          tokenStatus: 'expired',
          message: 'This single-use approval token has expired (30-minute limit exceeded).',
          requestType: 'deposit',
          deposit: check.deposit,
          record: check.deposit,
          expiresAt: check.expiresAt,
        });
      }

      if (check.status === 'used' || check.status === 'already_processed') {
        return res.status(409).json({
          success: false,
          tokenStatus: check.status,
          message: `This deposit request has already been processed (${check.deposit?.status?.toUpperCase()}) and the single-use token is invalidated.`,
          requestType: 'deposit',
          deposit: check.deposit,
          record: check.deposit,
        });
      }

      return res.json({
        success: true,
        tokenStatus: 'valid',
        requestType: 'deposit',
        action,
        deposit: check.deposit,
        record: check.deposit,
        expiresAt: check.expiresAt,
      });
    } catch (error: any) {
      console.error('[Email Review Verify Error]:', error);
      return res.status(500).json({
        success: false,
        message: error?.message || 'Failed to verify approval link.',
      });
    }
  }
);

app.post(
  '/api/admin/email-review/confirm',
  requireWhitelistedAdmin,
  async (req: AuthRequest, res: Response) => {
    const requestType =
      String(req.body?.requestType || 'deposit').trim().toLowerCase() === 'withdraw'
        ? 'withdraw'
        : 'deposit';
    const requestId = String(req.body?.requestId || '').trim();
    const rawToken = String(req.body?.token || '').trim();
    const action = String(req.body?.action || '').trim().toLowerCase();
    const rejectionReason =
      typeof req.body?.rejectionReason === 'string' ? req.body.rejectionReason : undefined;

    if (!requestId || !rawToken || (action !== 'approve' && action !== 'reject')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid confirmation payload.',
      });
    }

    const adminUid = req.user!.uid;
    const adminEmail = String(req.user!.email || adminUid).toLowerCase();

    try {
      if (requestType === 'withdraw') {
        const result = await confirmWithdrawalWithEmailToken({
          requestId,
          rawToken,
          action,
          adminUid,
          adminEmail,
          rejectionReason,
        });

        if (result.action === 'approve') {
          await syncApprovedWithdrawalToFirestore({
            requestId: result.withdrawal.requestCode,
            userId: result.withdrawal.userUid,
            amount: Number(result.withdrawal.amount),
            paymentMethod: result.withdrawal.method,
            accountNumber: result.withdrawal.accountNumber,
            adminUid,
            adminEmail,
          });

          const userEmailResult = await sendUserWithdrawalDecisionEmail({
            userEmail: result.withdrawal.userEmail,
            username: result.withdrawal.username,
            requestId: result.withdrawal.requestCode,
            amount: Number(result.withdrawal.amount),
            paymentMethod: result.withdrawal.method,
            accountNumber: result.withdrawal.accountNumber,
            decision: 'completed',
            processedAtIso: new Date().toISOString(),
          });

          return res.json({
            success: true,
            requestType: 'withdraw',
            action: 'completed',
            message: `Withdrawal ${result.withdrawal.requestCode} approved (BDT ${result.withdrawal.amount} to ${result.withdrawal.accountNumber}).`,
            record: { ...result.withdrawal, processedBy: 'Verified Admin' },
            userEmailSent: userEmailResult.sent,
          });
        }

        await syncRejectedWithdrawalToFirestore({
          requestId: result.withdrawal.requestCode,
          userId: result.withdrawal.userUid,
          amount: Number(result.withdrawal.amount),
          accountNumber: result.withdrawal.accountNumber,
          adminUid,
          adminEmail,
          rejectionReason: result.withdrawal.rejectionReason || 'Rejected by admin',
        });

        const userEmailResult = await sendUserWithdrawalDecisionEmail({
          userEmail: result.withdrawal.userEmail,
          username: result.withdrawal.username,
          requestId: result.withdrawal.requestCode,
          amount: Number(result.withdrawal.amount),
          paymentMethod: result.withdrawal.method,
          accountNumber: result.withdrawal.accountNumber,
          decision: 'rejected',
          rejectionReason: result.withdrawal.rejectionReason || undefined,
          processedAtIso: new Date().toISOString(),
        });

        return res.json({
          success: true,
          requestType: 'withdraw',
          action: 'rejected',
          message: `Withdrawal ${result.withdrawal.requestCode} rejected and BDT ${result.withdrawal.amount} refunded to ${result.withdrawal.username}.`,
          record: { ...result.withdrawal, processedBy: 'Verified Admin' },
          userEmailSent: userEmailResult.sent,
        });
      }

      const result = await confirmDepositWithEmailToken({
        requestId,
        rawToken,
        action,
        adminUid,
        adminEmail,
        rejectionReason,
      });

      if (result.action === 'approve' && result.user) {
        await syncApprovedDepositToFirestore({
          requestId: result.deposit.requestCode,
          userId: result.deposit.userUid,
          userEmail: result.deposit.userEmail,
          name: result.deposit.username,
          amount: Number(result.deposit.amount),
          paymentMethod: result.deposit.method,
          transactionId: result.deposit.trxId,
          adminUid,
          adminEmail,
        });

        const userEmailResult = await sendUserDepositDecisionEmail({
          userEmail: result.deposit.userEmail,
          username: result.deposit.username,
          requestId: result.deposit.requestCode,
          amount: Number(result.deposit.amount),
          paymentMethod: result.deposit.method,
          transactionId: result.deposit.trxId,
          decision: 'approved',
          reviewedAtIso: new Date().toISOString(),
        });

        return res.json({
          success: true,
          requestType: 'deposit',
          action: 'approved',
          message: `Deposit ${result.deposit.requestCode} approved. BDT ${result.deposit.amount} credited to ${result.deposit.username}.`,
          deposit: { ...result.deposit, reviewedBy: 'Verified Admin' },
          record: { ...result.deposit, reviewedBy: 'Verified Admin' },
          userEmailSent: userEmailResult.sent,
        });
      }

      await syncRejectedDepositToFirestore({
        requestId: result.deposit.requestCode,
        userId: result.deposit.userUid,
        amount: Number(result.deposit.amount),
        transactionId: result.deposit.trxId,
        adminUid,
        adminEmail,
        rejectionReason: result.deposit.rejectionReason || 'Rejected by admin',
      });

      const userEmailResult = await sendUserDepositDecisionEmail({
        userEmail: result.deposit.userEmail,
        username: result.deposit.username,
        requestId: result.deposit.requestCode,
        amount: Number(result.deposit.amount),
        paymentMethod: result.deposit.method,
        transactionId: result.deposit.trxId,
        decision: 'rejected',
        rejectionReason: result.deposit.rejectionReason || undefined,
        reviewedAtIso: new Date().toISOString(),
      });

      return res.json({
        success: true,
        requestType: 'deposit',
        action: 'rejected',
        message: `Deposit ${result.deposit.requestCode} rejected. No funds were credited.`,
        deposit: { ...result.deposit, reviewedBy: 'Verified Admin' },
        record: { ...result.deposit, reviewedBy: 'Verified Admin' },
        userEmailSent: userEmailResult.sent,
      });
    } catch (error: any) {
      const code = error?.message;
      if (
        code === 'DEPOSIT_NOT_FOUND' ||
        code === 'WITHDRAWAL_NOT_FOUND' ||
        code === 'INVALID_TOKEN'
      ) {
        return res.status(404).json({
          success: false,
          tokenStatus: 'invalid_token',
          message: 'Invalid or mismatched approval token.',
        });
      }
      if (code === 'TOKEN_EXPIRED') {
        return res.status(410).json({
          success: false,
          tokenStatus: 'expired',
          message: 'Approval token has expired (30-minute window elapsed).',
        });
      }
      if (code === 'TOKEN_ALREADY_USED' || code === 'ALREADY_PROCESSED') {
        return res.status(409).json({
          success: false,
          tokenStatus: 'already_processed',
          message: 'This request has already been processed and the token has been invalidated.',
        });
      }
      console.error('[Email Review Confirm Error]:', error);
      return res.status(500).json({
        success: false,
        message: error?.message || 'Failed to confirm request action.',
      });
    }
  }
);

// -------------------------------------------------------------
// 6. DEDICATED ADMIN PANEL API (/admin)
// -------------------------------------------------------------
app.get('/api/admin/panel/auth/status', async (_req: Request, res: Response) => {
  try {
    const envPass = String(process.env.ADMIN_PANEL_PASSCODE || '').trim();
    const dbHash = await getAdminPasscodeHash();
    return res.json({
      success: true,
      passcodeConfigured: Boolean(envPass || dbHash),
    });
  } catch {
    return res.json({
      success: true,
      passcodeConfigured: Boolean(String(process.env.ADMIN_PANEL_PASSCODE || '').trim()),
    });
  }
});

app.post('/api/admin/panel/auth/setup', async (req: Request, res: Response) => {
  try {
    const envPass = String(process.env.ADMIN_PANEL_PASSCODE || '').trim();
    const existingHash = await getAdminPasscodeHash();
    if (envPass || existingHash) {
      return res.status(409).json({
        success: false,
        message: 'এডমিন পাসকোড ইতিমধ্যেই সেট করা আছে। লগইন ফর্ম ব্যবহার করুন।',
      });
    }

    const passcode = String(req.body?.passcode || '').trim();
    if (passcode.length < 6 || passcode.length > 64) {
      return res.status(400).json({
        success: false,
        message: 'নূন্যতম ৬ অক্ষরের একটি নিরাপদ এডমিন পাসকোড দিন।',
      });
    }

    const hash = hashAdminPasscode(passcode);
    await setAdminPasscodeHash(hash);
    const session = issueAdminPanelSessionToken();

    return res.json({
      success: true,
      token: session.token,
      expiresAt: session.expiresAt,
      message: 'এডমিন পাসকোড সফলভাবে সেট হয়েছে।',
    });
  } catch (error: any) {
    console.error('[Admin Setup Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'পাসকোড সেট করতে সমস্যা হয়েছে।',
    });
  }
});

app.post('/api/admin/panel/auth/login', async (req: Request, res: Response) => {
  try {
    const passcode = String(req.body?.passcode || '').trim();
    if (!passcode) {
      return res.status(400).json({
        success: false,
        message: 'অনুগ্রহ করে এডমিন পাসকোড দিন।',
      });
    }

    const envPass = String(process.env.ADMIN_PANEL_PASSCODE || '').trim();
    let matched = false;

    if (envPass) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPass);
      matched = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    if (!matched) {
      const dbHash = await getAdminPasscodeHash();
      if (dbHash) {
        matched = verifyAdminPasscodeHash(passcode, dbHash);
      }
    }

    if (!matched) {
      return res.status(401).json({
        success: false,
        message: 'ভুল এডমিন পাসকোড! অনুগ্রহ করে সঠিক পাসকোড দিন।',
      });
    }

    const session = issueAdminPanelSessionToken();
    return res.json({
      success: true,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  } catch (error: any) {
    console.error('[Admin Login Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'লগইন যাচাই করতে সমস্যা হয়েছে।',
    });
  }
});

app.get(
  '/api/admin/panel/auth/verify',
  requireAdminPanelAuth,
  (req: AuthRequest, res: Response) => {
    return res.json({
      success: true,
      actorLabel: req.adminActor?.label || 'Admin Panel',
      authMode: req.adminActor?.authMode || 'passcode',
    });
  }
);

app.get(
  '/api/admin/panel/payments',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const status = String(req.query.status || 'all').trim();
      const search = String(req.query.search || '').trim();

      const [deposits, withdrawals, pgSettings] = await Promise.all([
        listAllDepositsForAdmin({ status, search }),
        listAllWithdrawalsForAdmin({ status, search }),
        getPersistedPaymentSettings(),
      ]);

      const settings = pgSettings
        ? { ...fallbackStore.settings, ...pgSettings }
        : fallbackStore.settings;

      return res.json({
        success: true,
        deposits,
        withdrawals,
        settings,
      });
    } catch (error: any) {
      console.error('[Admin Panel Payments Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'পেমেন্ট তালিকা লোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/deposits/:requestCode/decision',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    const requestCode = String(req.params.requestCode || '').trim();
    const action = String(req.body?.action || '').trim().toLowerCase();
    const rejectionReason =
      typeof req.body?.rejectionReason === 'string' ? req.body.rejectionReason : undefined;

    if (!requestCode || (action !== 'approve' && action !== 'reject')) {
      return res.status(400).json({
        success: false,
        message: 'অবৈধ ডিপোজিট অ্যাকশন অনুরোধ।',
      });
    }

    const adminUid = req.adminActor?.uid || 'admin-panel';
    const adminLabel = req.adminActor?.label || 'Admin Panel';
    const internalAdminEmail = req.user?.email || 'admin-panel@internal';

    try {
      const result = await processDepositDecisionFromPanel({
        requestCode,
        action,
        adminUid,
        adminLabel,
        rejectionReason,
      });

      if (result.action === 'approve' && result.user) {
        await syncApprovedDepositToFirestore({
          requestId: result.deposit.requestCode,
          userId: result.deposit.userUid,
          userEmail: result.deposit.userEmail,
          name: result.deposit.username,
          amount: Number(result.deposit.amount),
          paymentMethod: result.deposit.method,
          transactionId: result.deposit.trxId,
          adminUid,
          adminEmail: internalAdminEmail,
        });

        const userEmailResult = await sendUserDepositDecisionEmail({
          userEmail: result.deposit.userEmail,
          username: result.deposit.username,
          requestId: result.deposit.requestCode,
          amount: Number(result.deposit.amount),
          paymentMethod: result.deposit.method,
          transactionId: result.deposit.trxId,
          decision: 'approved',
          reviewedAtIso: new Date().toISOString(),
        });

        return res.json({
          success: true,
          action: 'approved',
          deposit: result.deposit,
          userEmailSent: userEmailResult.sent,
          message: `${result.deposit.requestCode} ডিপোজিট অনুমোদিত হয়েছে (৳${result.deposit.amount} যোগ হয়েছে)।`,
        });
      }

      await syncRejectedDepositToFirestore({
        requestId: result.deposit.requestCode,
        userId: result.deposit.userUid,
        amount: Number(result.deposit.amount),
        transactionId: result.deposit.trxId,
        adminUid,
        adminEmail: internalAdminEmail,
        rejectionReason: result.deposit.rejectionReason || 'Rejected by admin',
      });

      const userEmailResult = await sendUserDepositDecisionEmail({
        userEmail: result.deposit.userEmail,
        username: result.deposit.username,
        requestId: result.deposit.requestCode,
        amount: Number(result.deposit.amount),
        paymentMethod: result.deposit.method,
        transactionId: result.deposit.trxId,
        decision: 'rejected',
        rejectionReason: result.deposit.rejectionReason || undefined,
        reviewedAtIso: new Date().toISOString(),
      });

      return res.json({
        success: true,
        action: 'rejected',
        deposit: result.deposit,
        userEmailSent: userEmailResult.sent,
        message: `${result.deposit.requestCode} ডিপোজিট বাতিল করা হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'DEPOSIT_NOT_FOUND') {
        return res.status(404).json({ success: false, message: 'ডিপোজিট রিকোয়েস্ট খুঁজে পাওয়া যায়নি।' });
      }
      if (error?.message === 'ALREADY_PROCESSED') {
        return res.status(409).json({
          success: false,
          message: 'এই ডিপোজিট রিকোয়েস্টটি ইতিমধ্যেই প্রসেস করা হয়েছে।',
        });
      }
      console.error('[Admin Panel Deposit Decision Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ডিপোজিট সিদ্ধান্ত সংরক্ষণ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/withdrawals/:requestCode/decision',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    const requestCode = String(req.params.requestCode || '').trim();
    const action = String(req.body?.action || '').trim().toLowerCase();
    const rejectionReason =
      typeof req.body?.rejectionReason === 'string' ? req.body.rejectionReason : undefined;

    if (!requestCode || (action !== 'approve' && action !== 'reject')) {
      return res.status(400).json({
        success: false,
        message: 'অবৈধ উইথড্রয়াল অ্যাকশন অনুরোধ।',
      });
    }

    const adminUid = req.adminActor?.uid || 'admin-panel';
    const adminLabel = req.adminActor?.label || 'Admin Panel';
    const internalAdminEmail = req.user?.email || 'admin-panel@internal';

    try {
      const result = await processWithdrawalDecisionFromPanel({
        requestCode,
        action,
        adminUid,
        adminLabel,
        rejectionReason,
      });

      if (result.action === 'approve') {
        await syncApprovedWithdrawalToFirestore({
          requestId: result.withdrawal.requestCode,
          userId: result.withdrawal.userUid,
          amount: Number(result.withdrawal.amount),
          paymentMethod: result.withdrawal.method,
          accountNumber: result.withdrawal.accountNumber,
          adminUid,
          adminEmail: internalAdminEmail,
        });

        const userEmailResult = await sendUserWithdrawalDecisionEmail({
          userEmail: result.withdrawal.userEmail,
          username: result.withdrawal.username,
          requestId: result.withdrawal.requestCode,
          amount: Number(result.withdrawal.amount),
          paymentMethod: result.withdrawal.method,
          accountNumber: result.withdrawal.accountNumber,
          decision: 'completed',
          processedAtIso: new Date().toISOString(),
        });

        return res.json({
          success: true,
          action: 'completed',
          withdrawal: result.withdrawal,
          userEmailSent: userEmailResult.sent,
          message: `${result.withdrawal.requestCode} উইথড্রয়াল অনুমোদিত হয়েছে (৳${result.withdrawal.amount})।`,
        });
      }

      await syncRejectedWithdrawalToFirestore({
        requestId: result.withdrawal.requestCode,
        userId: result.withdrawal.userUid,
        amount: Number(result.withdrawal.amount),
        accountNumber: result.withdrawal.accountNumber,
        adminUid,
        adminEmail: internalAdminEmail,
        rejectionReason: result.withdrawal.rejectionReason || 'Rejected by admin',
      });

      const userEmailResult = await sendUserWithdrawalDecisionEmail({
        userEmail: result.withdrawal.userEmail,
        username: result.withdrawal.username,
        requestId: result.withdrawal.requestCode,
        amount: Number(result.withdrawal.amount),
        paymentMethod: result.withdrawal.method,
        accountNumber: result.withdrawal.accountNumber,
        decision: 'rejected',
        rejectionReason: result.withdrawal.rejectionReason || undefined,
        processedAtIso: new Date().toISOString(),
      });

      return res.json({
        success: true,
        action: 'rejected',
        withdrawal: result.withdrawal,
        userEmailSent: userEmailResult.sent,
        message: `${result.withdrawal.requestCode} উইথড্রয়াল বাতিল ও ৳${result.withdrawal.amount} রিফান্ড হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'WITHDRAWAL_NOT_FOUND') {
        return res.status(404).json({ success: false, message: 'উইথড্রয়াল রিকোয়েস্ট খুঁজে পাওয়া যায়নি।' });
      }
      if (error?.message === 'ALREADY_PROCESSED') {
        return res.status(409).json({
          success: false,
          message: 'এই উইথড্রয়াল রিকোয়েস্টটি ইতিমধ্যেই প্রসেস করা হয়েছে।',
        });
      }
      console.error('[Admin Panel Withdrawal Decision Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'উইথড্রয়াল সিদ্ধান্ত সংরক্ষণ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.get(
  '/api/admin/panel/products',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const items = await listAllProductsAdmin();
      return res.json({ success: true, products: items });
    } catch (error: any) {
      console.error('[Admin Panel Products List Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'প্রডাক্ট তালিকা লোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/upload-image',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const dataUrl = String(req.body?.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        return res.status(400).json({
          success: false,
          message: 'শুধুমাত্র বৈধ PNG, JPG, WEBP বা GIF ছবি আপলোড করুন।',
        });
      }

      const mime = match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'ছবির সাইজ অবশ্যই ৫ মেগাবাইটের কম হতে হবে।',
        });
      }

      const ext =
        mime === 'image/png'
          ? 'png'
          : mime === 'image/webp'
          ? 'webp'
          : mime === 'image/gif'
          ? 'gif'
          : 'jpg';
      const uniqueName = `prod_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.resolve(UPLOADS_PRODUCTS_DIR, uniqueName);
      if (!targetPath.startsWith(UPLOADS_PRODUCTS_DIR + path.sep)) {
        return res.status(400).json({ success: false, message: 'Invalid image path' });
      }
      fs.writeFileSync(targetPath, buffer);
      return res.json({ success: true, imageUrl: `/uploads/products/${uniqueName}` });
    } catch (error: any) {
      console.error('[Admin Panel Image Upload Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ছবি আপলোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/products',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const created = await createProduct({
        titleBn: String(req.body?.titleBn || ''),
        titleEn: String(req.body?.titleEn || ''),
        category: String(req.body?.category || 'slots'),
        provider: String(req.body?.provider || 'Babu22'),
        image: String(req.body?.image || ''),
        badge: req.body?.badge ? String(req.body.badge) : null,
        rtp: req.body?.rtp ? String(req.body.rtp) : '97.0%',
        playableType: String(req.body?.playableType || 'slots'),
        isLive: Boolean(req.body?.isLive),
        minBet: Number(req.body?.minBet || 10),
        maxMultiplier: String(req.body?.maxMultiplier || '5,000x'),
        studioName: req.body?.studioName ? String(req.body.studioName) : null,
        dealerName: req.body?.dealerName ? String(req.body.dealerName) : null,
        isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
        sortOrder: Number(req.body?.sortOrder || 0),
      });

      return res.status(201).json({
        success: true,
        product: created,
        message: `"${created.titleBn}" সফলভাবে প্রডাক্ট তালিকায় যোগ হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'PRODUCT_TITLE_REQUIRED') {
        return res.status(400).json({ success: false, message: 'প্রডাক্টের নাম (বাংলা/ইংরেজি) দিন।' });
      }
      if (error?.message === 'INVALID_IMAGE_URL') {
        return res.status(400).json({
          success: false,
          message: 'সঠিক ছবির লিংক দিন অথবা ছবি আপলোড করুন।',
        });
      }
      console.error('[Admin Create Product Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'নতুন প্রডাক্ট যোগ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.patch(
  '/api/admin/panel/products/:id',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const updated = await updateProduct(String(req.params.id || ''), req.body || {});
      if (!updated) {
        return res.status(404).json({ success: false, message: 'প্রডাক্ট খুঁজে পাওয়া যায়নি।' });
      }
      return res.json({
        success: true,
        product: updated,
        message: `"${updated.titleBn}" আপডেট করা হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'INVALID_IMAGE_URL') {
        return res.status(400).json({ success: false, message: 'অবৈধ ছবির লিংক।' });
      }
      console.error('[Admin Update Product Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'প্রডাক্ট আপডেট করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.delete(
  '/api/admin/panel/products/:id',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await deleteProduct(String(req.params.id || ''));
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'প্রডাক্ট খুঁজে পাওয়া যায়নি।' });
      }
      return res.json({
        success: true,
        deletedId: deleted.id,
        deletedSlug: deleted.slug,
        message: `"${deleted.titleBn}" স্থায়ীভাবে বাদ দেওয়া হয়েছে।`,
      });
    } catch (error: any) {
      console.error('[Admin Delete Product Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'প্রডাক্ট বাদ দিতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/products/restore-defaults',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const restoredCount = await restoreDefaultCatalogProducts();
      const items = await listAllProductsAdmin();
      return res.json({
        success: true,
        restoredCount,
        products: items,
        message:
          restoredCount > 0
            ? `${restoredCount}টি ডিফল্ট প্রডাক্ট পুনরায় যোগ করা হয়েছে।`
            : 'সব ডিফল্ট প্রডাক্ট ইতিমধ্যেই তালিকায় রয়েছে।',
      });
    } catch (error: any) {
      console.error('[Admin Restore Products Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ডিফল্ট প্রডাক্ট রিস্টোর করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.get(
  '/api/admin/panel/categories',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const [categories, sections] = await Promise.all([
        getAllAppCategories(),
        getAllAppSections(),
      ]);
      return res.json({ success: true, categories, sections });
    } catch (error: any) {
      console.error('[Admin Categories List Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ক্যাটাগরি তালিকা লোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/categories',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const created = await createAppCategory({
        id: req.body?.id ? String(req.body.id) : undefined,
        labelBn: String(req.body?.labelBn || ''),
        iconName: req.body?.iconName ? String(req.body.iconName) : 'Grid',
      });
      const categories = await getAllAppCategories();
      return res.status(201).json({
        success: true,
        category: created,
        categories,
        message: `"${created.labelBn}" নতুন ক্যাটাগরি সফলভাবে যোগ হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'CATEGORY_LABEL_REQUIRED') {
        return res.status(400).json({ success: false, message: 'ক্যাটাগরির নাম দিন।' });
      }
      if (error?.message === 'CATEGORY_ALREADY_EXISTS') {
        return res.status(409).json({ success: false, message: 'এই আইডির ক্যাটাগরি ইতিমধ্যেই রয়েছে।' });
      }
      console.error('[Admin Create Category Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'নতুন ক্যাটাগরি যোগ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.patch(
  '/api/admin/panel/categories/:id',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const updated = await updateAppCategory(String(req.params.id || ''), req.body || {});
      if (!updated) {
        return res.status(404).json({ success: false, message: 'ক্যাটাগরি খুঁজে পাওয়া যায়নি।' });
      }
      const categories = await getAllAppCategories();
      return res.json({
        success: true,
        category: updated,
        categories,
        message: `"${updated.labelBn}" ক্যাটাগরি আপডেট হয়েছে।`,
      });
    } catch (error: any) {
      console.error('[Admin Update Category Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ক্যাটাগরি আপডেট করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.delete(
  '/api/admin/panel/categories/:id',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const result = await deleteAppCategory(String(req.params.id || ''));
      if (!result) {
        return res.status(404).json({ success: false, message: 'ক্যাটাগরি খুঁজে পাওয়া যায়নি।' });
      }
      return res.json({
        success: true,
        deletedId: result.deleted.id,
        categories: result.remaining,
        message: `"${result.deleted.labelBn}" ক্যাটাগরি বাতিল করা হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'CANNOT_DELETE_ALL_CATEGORY') {
        return res.status(400).json({
          success: false,
          message: '"সব গেম" মূল ক্যাটাগরি বাতিল করা যাবে না।',
        });
      }
      console.error('[Admin Delete Category Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ক্যাটাগরি বাতিল করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/categories/restore-defaults',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const categories = await restoreDefaultAppCategories();
      return res.json({
        success: true,
        categories,
        message: 'সকল ডিফল্ট ক্যাটাগরি পুনরায় চালু হয়েছে।',
      });
    } catch (error: any) {
      console.error('[Admin Restore Categories Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ক্যাটাগরি রিস্টোর করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.patch(
  '/api/admin/panel/sections/:id',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const updated = await updateAppSection(String(req.params.id || ''), req.body || {});
      if (!updated) {
        return res.status(404).json({ success: false, message: 'সেকশন খুঁজে পাওয়া যায়নি।' });
      }
      await syncFeatureFlagFromSection(updated.id, updated.isActive);
      const [sections, features] = await Promise.all([
        getAllAppSections(),
        getAllFeatureConfigs(),
      ]);
      return res.json({
        success: true,
        section: updated,
        sections,
        features,
        message: `"${updated.labelBn}" ${updated.isActive ? 'চালু করা হয়েছে' : 'বাতিল / বন্ধ করা হয়েছে'}।`,
      });
    } catch (error: any) {
      console.error('[Admin Update Section Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'সেকশন আপডেট করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.get(
  '/api/admin/panel/features',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const features = await getAllFeatureConfigs();
      return res.json({ success: true, features });
    } catch (error: any) {
      console.error('[Admin Features Load Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ফিচার কনফিগারেশন লোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.put(
  '/api/admin/panel/features/:featureKey',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    const featureKey = String(req.params.featureKey || '').trim();
    if (!isValidFeatureKey(featureKey)) {
      return res.status(400).json({
        success: false,
        message: 'অবৈধ ফিচার কী।',
      });
    }
    try {
      const updatedFeature = await saveFeatureConfig(featureKey, req.body || {});
      const [features, sections] = await Promise.all([
        getAllFeatureConfigs(),
        getAllAppSections(),
      ]);
      return res.json({
        success: true,
        featureKey,
        feature: updatedFeature,
        features,
        sections,
        message: 'ফিচার সেটিংস ও কনটেন্ট সফলভাবে সেভ হয়েছে!',
      });
    } catch (error: any) {
      if (error?.message === 'INVALID_IMAGE_URL') {
        return res.status(400).json({
          success: false,
          message: 'সঠিক ছবির লিংক দিন অথবা ছবি আপলোড করুন।',
        });
      }
      console.error('[Admin Feature Save Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ফিচার সেটিংস সংরক্ষণ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/features/:featureKey/restore-defaults',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    const featureKey = String(req.params.featureKey || '').trim();
    if (!isValidFeatureKey(featureKey)) {
      return res.status(400).json({
        success: false,
        message: 'অবৈধ ফিচার কী।',
      });
    }
    try {
      const restored = await restoreDefaultFeatureConfig(featureKey);
      const [features, sections] = await Promise.all([
        getAllFeatureConfigs(),
        getAllAppSections(),
      ]);
      return res.json({
        success: true,
        featureKey,
        feature: restored,
        features,
        sections,
        message: 'ডিফল্ট ফিচার সেটিংস ও আইটেম সফলভাবে রিস্টোর হয়েছে।',
      });
    } catch (error: any) {
      console.error('[Admin Feature Restore Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ডিফল্ট ফিচার রিস্টোর করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.put(
  '/api/admin/panel/settings',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const body = req.body || {};
      const nextSettings = {
        bkashNumber: String(body.bkashNumber ?? fallbackStore.settings.bkashNumber).trim().slice(0, 40),
        nagadNumber: String(body.nagadNumber ?? fallbackStore.settings.nagadNumber).trim().slice(0, 40),
        rocketNumber: String(body.rocketNumber ?? fallbackStore.settings.rocketNumber).trim().slice(0, 40),
        upayNumber: String(body.upayNumber ?? fallbackStore.settings.upayNumber).trim().slice(0, 40),
        minDeposit: Math.max(10, Number(body.minDeposit ?? fallbackStore.settings.minDeposit) || 200),
        maxDeposit: Math.max(100, Number(body.maxDeposit ?? fallbackStore.settings.maxDeposit) || 50000),
        minWithdrawal: Math.max(
          10,
          Number(body.minWithdrawal ?? fallbackStore.settings.minWithdrawal) || 500
        ),
        maxWithdrawal: Math.max(
          100,
          Number(body.maxWithdrawal ?? fallbackStore.settings.maxWithdrawal) || 25000
        ),
        maintenanceMode: Boolean(body.maintenanceMode),
        announcement: String(body.announcement ?? fallbackStore.settings.announcement)
          .trim()
          .slice(0, 400),
        updatedAt: new Date().toISOString(),
      };

      await savePersistedPaymentSettings(nextSettings);
      fallbackStore.settings = nextSettings;

      // Best-effort Firestore mirror
      try {
        const firestoreDb = getAdminDb();
        if (firestoreDb) {
          await firestoreDb.collection('app_settings').doc('global').set(nextSettings, { merge: true });
        }
      } catch {
        // Non-blocking fallback
      }

      return res.json({
        success: true,
        settings: nextSettings,
        message: 'পেমেন্ট সেটিংস সফলভাবে আপডেট হয়েছে।',
      });
    } catch (error: any) {
      console.error('[Admin Update Settings Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'সেটিংস সেভ করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.get(
  '/api/admin/panel/users',
  requireAdminPanelAuth,
  async (_req: AuthRequest, res: Response) => {
    try {
      const allUsers = await listAllUsers();
      return res.json({
        success: true,
        users: allUsers.map((u) => ({
          id: u.id,
          uid: u.uid,
          email: u.email,
          username: u.username,
          role: u.role,
          balance: Number(u.balance || 0),
          bonusBalance: Number(u.bonusBalance || 0),
          totalWon: Number(u.totalWon || 0),
          totalBet: Number(u.totalBet || 0),
          vipPoints: Number(u.vipPoints || 0),
          vipTier: u.vipTier,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt,
        })),
      });
    } catch (error: any) {
      console.error('[Admin Users List Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ইউজার তালিকা লোড করতে সমস্যা হয়েছে।',
      });
    }
  }
);

app.post(
  '/api/admin/panel/users/:uid/adjust',
  requireAdminPanelAuth,
  async (req: AuthRequest, res: Response) => {
    const uid = String(req.params.uid || '').trim();
    if (!uid || uid.length > 128) {
      return res.status(400).json({ success: false, message: 'অবৈধ ইউজার আইডি।' });
    }
    const deltaAmount = Number(req.body?.deltaAmount || 0);
    const vipPointsDelta = Math.round(Number(req.body?.vipPointsDelta || 0));
    const reason = String(req.body?.reason || 'অ্যাডমিন ম্যানুয়াল অ্যাডজাস্টমেন্ট').trim().slice(0, 200);

    if (
      !Number.isFinite(deltaAmount) ||
      !Number.isFinite(vipPointsDelta) ||
      Math.abs(deltaAmount) > 1000000 ||
      Math.abs(vipPointsDelta) > 100000 ||
      (deltaAmount === 0 && vipPointsDelta === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'সঠিক ব্যালেন্স বা VIP পয়েন্টের পরিমাণ দিন।',
      });
    }

    try {
      const updated = await adjustUserBalanceAndPoints(uid, deltaAmount, vipPointsDelta);
      try {
        await db.insert(adminAuditLogs).values({
          adminUid: req.adminActor?.uid || 'admin-panel',
          adminEmail: req.user?.email || req.adminActor?.label || 'admin-panel@internal',
          action: 'admin_wallet_adjust',
          targetRequestId: updated.id,
          targetUserUid: uid,
          amount: deltaAmount,
          details: `${reason} (Balance Δ: ${deltaAmount}, VIP Δ: ${vipPointsDelta})`,
        });
      } catch {
        // Non-blocking audit log fallback
      }

      return res.json({
        success: true,
        user: updated,
        message: `"${updated.username}" এর ওয়ালেট/VIP সফলভাবে আপডেট হয়েছে।`,
      });
    } catch (error: any) {
      if (error?.message === 'USER_NOT_FOUND') {
        return res.status(404).json({ success: false, message: 'ইউজার খুঁজে পাওয়া যায়নি।' });
      }
      console.error('[Admin Adjust User Error]:', error);
      return res.status(500).json({
        success: false,
        message: 'ইউজার অ্যাকাউন্ট আপডেট করতে সমস্যা হয়েছে।',
      });
    }
  }
);

// Fast liveness probe for dev server startup checks
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ ok: true, status: 'ready' });
});

function parseCliFlag(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const eqPrefix = `${flag}=`;
  const eqArg = process.argv.find((arg) => arg.startsWith(eqPrefix));
  return eqArg ? eqArg.slice(eqPrefix.length) : undefined;
}

// -------------------------------------------------------------
// VITE DEV SERVER INTEGRATION (PORT 3000)
// -------------------------------------------------------------
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';
  const cliPort = Number(parseCliFlag('--port'));
  const envPort = Number(process.env.PORT);
  const PORT =
    (Number.isFinite(cliPort) && cliPort > 0 ? cliPort : 0) ||
    (isDev ? (envPort && envPort !== 8080 ? envPort : 3000) : envPort || 3000);
  const HOST = parseCliFlag('--host') || '0.0.0.0';

  let viteServer: any = null;

  if (isDev) {
    // Ensure Vite middleware does not bind standalone HMR WebSocket port 24678 on restarts
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    // Initialize Vite asynchronously after Express starts listening so port 3000 binds immediately
    const viteReadyPromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          watch: null,
          allowedHosts: true,
        },
        appType: 'spa',
      }).then((vite) => {
        viteServer = vite;
        return vite;
      })
    );

    viteReadyPromise.catch((err) => {
      console.error('Vite Dev Middleware Initialization Error:', err);
    });

    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url) { return url; }
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay {}
`);
      });
    }

    app.use(async (req, res, next) => {
      try {
        const vite = viteServer || (await viteReadyPromise);
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  const httpServer = app.listen(PORT, HOST, () => {
    console.log(`🚀 Babu22 Full-Stack Server running at http://${HOST}:${PORT}`);
  });

  const shutdown = async () => {
    try {
      if (viteServer && typeof viteServer.close === 'function') {
        await viteServer.close();
      }
    } catch {
      // Ignore Vite close errors on exit
    }
    try {
      httpServer.closeAllConnections?.();
    } catch {
      // Ignore
    }
    httpServer.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1000).unref();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal Server Boot Error:', err);
  process.exit(1);
});
