import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  LogIn,
  LogOut,
  AlertTriangle,
  Check,
  Ban,
  RefreshCw,
  User,
  Hash,
  Smartphone,
  CreditCard,
  ExternalLink,
  Lock,
  ArrowUpRight,
} from 'lucide-react';
import { FirebaseUser } from '../firebase';
import { sound } from '../utils/audio';

export interface EmailReviewParams {
  requestType: 'deposit' | 'withdraw';
  requestId: string;
  token: string;
  action: 'approve' | 'reject';
}

interface ReviewRecordView {
  requestType: 'deposit' | 'withdraw';
  requestCode: string;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  senderNumber?: string;
  trxId?: string;
  screenshotUrl?: string;
  accountNumber?: string;
  status: string;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
}

interface AdminReviewPageProps {
  reviewParams: EmailReviewParams;
  firebaseUser: FirebaseUser | null;
  onSignInWithGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onStatusChanged: (message: string) => void;
}

type TokenValidationState =
  | 'idle'
  | 'valid'
  | 'invalid_link'
  | 'invalid_token'
  | 'expired'
  | 'used'
  | 'already_processed';

export const AdminReviewPage: React.FC<AdminReviewPageProps> = ({
  reviewParams,
  firebaseUser,
  onSignInWithGoogle,
  onSignOutGoogle,
  onStatusChanged,
}) => {
  const { requestType, requestId, token, action } = reviewParams;
  const isWithdraw = requestType === 'withdraw';
  const hasValidParams = Boolean(
    requestId && token && (action === 'approve' || action === 'reject')
  );

  const [record, setRecord] = useState<ReviewRecordView | null>(null);
  const [tokenState, setTokenState] = useState<TokenValidationState>(
    hasValidParams ? 'idle' : 'invalid_link'
  );
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [isForbidden, setIsForbidden] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedResult, setCompletedResult] = useState<{
    decision: 'approved' | 'rejected';
    message: string;
    userEmailSent?: boolean;
  } | null>(null);

  const normalizeRecord = useCallback(
    (raw: any): ReviewRecordView => ({
      requestType,
      requestCode: String(raw.requestCode || raw.requestId || requestId),
      userUid: String(raw.userUid || raw.userId || ''),
      userEmail: String(raw.userEmail || ''),
      username: String(raw.username || raw.name || 'Player'),
      method: String(raw.method || raw.paymentMethod || 'bkash'),
      amount: Number(raw.amount || 0),
      senderNumber: raw.senderNumber ? String(raw.senderNumber) : undefined,
      trxId: raw.trxId || raw.transactionId ? String(raw.trxId || raw.transactionId) : undefined,
      screenshotUrl: raw.screenshotUrl ? String(raw.screenshotUrl) : '',
      accountNumber: raw.accountNumber ? String(raw.accountNumber) : undefined,
      status: String(raw.status || 'pending'),
      reviewedBy: raw.reviewedBy || raw.processedBy || null,
      rejectionReason: raw.rejectionReason || null,
      createdAt: String(raw.createdAt || new Date().toISOString()),
    }),
    [requestId, requestType]
  );

  const verifyEmailLink = useCallback(async () => {
    if (!hasValidParams) {
      setTokenState('invalid_link');
      setErrorMsg(
        'This confirmation link is incomplete or invalid. Please use the button inside the admin notification email.'
      );
      return;
    }
    if (!firebaseUser) return;

    setIsLoading(true);
    setErrorMsg(null);
    setIsForbidden(false);

    try {
      const idToken = await firebaseUser.getIdToken(true);
      const url = `/api/admin/email-review?type=${encodeURIComponent(
        requestType
      )}&requestId=${encodeURIComponent(requestId)}&token=${encodeURIComponent(
        token
      )}&action=${encodeURIComponent(action)}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await res.json();

      if (res.status === 403) {
        setIsForbidden(true);
        setRecord(null);
        setErrorMsg(
          data.message ||
            'Access Denied: Only the authorized admin account is permitted to process this request.'
        );
        return;
      }

      const rawPayload = data.record || data.deposit;

      if (!res.ok || !data.success || !rawPayload) {
        const statusCode = data.tokenStatus as TokenValidationState | undefined;
        setTokenState(statusCode || 'invalid_token');
        setErrorMsg(data.message || 'Invalid or expired approval token.');
        if (rawPayload) {
          setRecord(normalizeRecord(rawPayload));
        } else {
          setRecord(null);
        }
        return;
      }

      setTokenState('valid');
      setExpiresAt(data.expiresAt || null);
      setRecord(normalizeRecord(rawPayload));
    } catch {
      setErrorMsg('Unable to reach verification server. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  }, [hasValidParams, firebaseUser, requestType, requestId, token, action, normalizeRecord]);

  useEffect(() => {
    if (!hasValidParams) {
      setTokenState('invalid_link');
      return;
    }
    if (firebaseUser) {
      verifyEmailLink();
    } else {
      setRecord(null);
      setIsForbidden(false);
    }
  }, [hasValidParams, firebaseUser, verifyEmailLink]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMsg(null);
    sound.playClick();
    try {
      await onSignInWithGoogle();
    } catch {
      setErrorMsg('Google Sign-In failed or was cancelled. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleConfirmDecision = async () => {
    if (!firebaseUser || !record || tokenState !== 'valid' || isProcessing) return;
    setIsProcessing(true);
    setErrorMsg(null);
    sound.playClick();

    try {
      const idToken = await firebaseUser.getIdToken(true);
      const res = await fetch('/api/admin/email-review/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          requestType,
          requestId,
          token,
          action,
          rejectionReason: action === 'reject' ? rejectionReason.trim() : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.tokenStatus) {
          setTokenState(data.tokenStatus);
        }
        setErrorMsg(data.message || 'Confirmation failed.');
        sound.playCrash();
        return;
      }

      const updatedPayload = data.record || data.deposit;
      if (updatedPayload) {
        setRecord(normalizeRecord(updatedPayload));
      }
      const isApprovedDecision = data.action === 'approved' || data.action === 'completed';
      setCompletedResult({
        decision: isApprovedDecision ? 'approved' : 'rejected',
        message: data.message,
        userEmailSent: Boolean(data.userEmailSent),
      });
      sound.playWinChime();
      onStatusChanged(data.message);
    } catch {
      setErrorMsg('Server error while processing confirmation.');
      sound.playCrash();
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (iso?: string | null) => {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const isApproveAction = action === 'approve';

  return (
    <div className="min-h-screen bg-[#070b14] text-gray-100 flex flex-col">
      {/* Minimal Standalone Header */}
      <header className="border-b border-gray-800 bg-[#0b101b]/95 backdrop-blur-md">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
              {isWithdraw ? <ArrowUpRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-white">
                {isWithdraw ? 'Secure Withdrawal Confirmation' : 'Secure Deposit Confirmation'}
              </h1>
              <p className="text-[11px] text-gray-400">
                Single-Use Email Verification · Server-Validated Transaction
              </p>
            </div>
          </div>

          {firebaseUser && (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-xl truncate max-w-[190px]">
                {firebaseUser.email}
              </span>
              <button
                type="button"
                onClick={onSignOutGoogle}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-gray-300 inline-flex items-center gap-1 cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 sm:py-10">
        {/* Gate 0: Missing or Malformed Email Token Parameters */}
        {!hasValidParams ? (
          <div className="bg-[#0f172a] border border-rose-500/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-black text-rose-300">Invalid Approval Link</h2>
              <p className="text-xs sm:text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                This confirmation page can only be opened using the{' '}
                <strong className="text-white">APPROVE</strong> or{' '}
                <strong className="text-white">REJECT</strong> button inside the official notification email.
              </p>
            </div>
          </div>
        ) : !firebaseUser ? (
          /* Gate 1: Admin Google Sign-In Required */
          <div className="bg-[#0f172a] border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <span
                className={`inline-block text-[11px] font-black uppercase px-3 py-1 rounded-lg border ${
                  isApproveAction
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                }`}
              >
                Action:{' '}
                {isWithdraw
                  ? isApproveAction
                    ? 'Approve Withdrawal'
                    : 'Reject & Refund Withdrawal'
                  : isApproveAction
                  ? 'Approve Deposit'
                  : 'Reject Deposit'}
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white">
                Authorized Admin Sign-In Required
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                Sign in with Google using the authorized administrator account to verify{' '}
                {isWithdraw ? 'withdrawal' : 'deposit'} request{' '}
                <span className="font-mono text-amber-300">{requestId}</span>.
              </p>
            </div>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleSignIn}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-4 h-4 stroke-[2.5]" />
              <span>{isSigningIn ? 'Signing in...' : 'Sign In with Google (Admin)'}</span>
            </button>
          </div>
        ) : isForbidden ? (
          /* Gate 2: Authenticated Email Not in Server Whitelist */
          <div className="bg-[#0f172a] border border-rose-500/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto">
              <Ban className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-black text-rose-300">Unauthorized Account</h2>
              <p className="text-xs sm:text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                Signed-in email <span className="font-mono text-white">{firebaseUser.email}</span> is
                not authorized on the server admin whitelist.
              </p>
              {errorMsg && <p className="text-xs text-rose-300/90">{errorMsg}</p>}
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSignOutGoogle();
                await handleGoogleSignIn();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-gray-700 text-amber-300 font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch Google Account</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="bg-[#0f172a] border border-gray-800 rounded-3xl p-10 text-center space-y-3">
            <RefreshCw className="w-7 h-7 text-amber-400 animate-spin mx-auto" />
            <p className="text-sm text-gray-300">Verifying single-use approval token...</p>
          </div>
        ) : completedResult && record ? (
          /* Gate 5: Confirmation Success Screen */
          <div
            className={`bg-[#0f172a] border rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl ${
              completedResult.decision === 'approved'
                ? 'border-emerald-500/40'
                : 'border-rose-500/40'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto ${
                completedResult.decision === 'approved'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
              }`}
            >
              {completedResult.decision === 'approved' ? (
                <CheckCircle2 className="w-8 h-8" />
              ) : (
                <XCircle className="w-8 h-8" />
              )}
            </div>

            <div className="space-y-1.5">
              <span
                className={`inline-block text-[11px] font-black uppercase px-3 py-1 rounded-lg border ${
                  completedResult.decision === 'approved'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                }`}
              >
                Status:{' '}
                {isWithdraw && completedResult.decision === 'approved'
                  ? 'COMPLETED'
                  : completedResult.decision.toUpperCase()}
              </span>
              <h2 className="text-xl font-black text-white">
                {isWithdraw
                  ? completedResult.decision === 'approved'
                    ? 'Withdrawal Approved & Completed'
                    : 'Withdrawal Rejected & Balance Refunded'
                  : completedResult.decision === 'approved'
                  ? 'Deposit Approved & Wallet Credited'
                  : 'Deposit Request Rejected'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 max-w-md mx-auto">
                {completedResult.message}
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-left space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-gray-400">
                  {isWithdraw ? 'Withdrawal Request ID' : 'Deposit Request ID'}
                </span>
                <span className="font-mono text-amber-300 font-bold">{record.requestCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Username</span>
                <span className="text-white font-semibold">{record.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Amount</span>
                <span className="font-mono font-bold text-emerald-400">
                  BDT {Number(record.amount).toLocaleString('en-US')}
                </span>
              </div>
              {isWithdraw ? (
                <div className="flex justify-between">
                  <span className="text-gray-400">Recipient Number</span>
                  <span className="font-mono text-amber-300">{record.accountNumber || '—'}</span>
                </div>
              ) : (
                <div className="flex justify-between">
                  <span className="text-gray-400">Transaction ID</span>
                  <span className="font-mono text-amber-300">{record.trxId || '—'}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-400">Processed By</span>
                <span className="font-mono text-gray-200">{firebaseUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Single-Use Token</span>
                <span className="text-emerald-400 font-semibold">Invalidated</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">User Notification</span>
                <span className="text-gray-200">
                  {completedResult.userEmailSent ? 'Sent' : 'Recorded in wallet'}
                </span>
              </div>
            </div>
          </div>
        ) : tokenState !== 'valid' || !record ? (
          /* Gate 3: Invalid / Expired / Already Processed Token Warning */
          <div className="bg-[#0f172a] border border-rose-500/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto">
              {tokenState === 'expired' ? (
                <Clock className="w-7 h-7" />
              ) : (
                <AlertTriangle className="w-7 h-7" />
              )}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-black text-rose-300">
                {tokenState === 'expired'
                  ? 'Approval Token Expired'
                  : tokenState === 'used' || tokenState === 'already_processed'
                  ? 'Token Already Used / Request Processed'
                  : 'Invalid Approval Token'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                {errorMsg ||
                  'This approval link is invalid, has already been used, or exceeded the 30-minute expiration window.'}
              </p>
            </div>
            {record && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-left space-y-1.5 max-w-sm mx-auto">
                <div className="flex justify-between">
                  <span className="text-gray-400">Request ID</span>
                  <span className="font-mono text-amber-300">{record.requestCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Current Status</span>
                  <span className="font-black uppercase text-white">{record.status}</span>
                </div>
                {record.reviewedBy && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Processed By</span>
                    <span className="font-mono text-gray-200">{record.reviewedBy}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Gate 4: Valid Token Confirmation Screen */
          <div className="bg-[#0f172a] border border-amber-500/30 rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-800">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                  {isWithdraw ? 'Withdrawal Request ID' : 'Deposit Request ID'}
                </div>
                <div className="text-base sm:text-lg font-mono font-black text-amber-300">
                  {record.requestCode}
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase px-3 py-1.5 rounded-xl border bg-amber-500/15 text-amber-300 border-amber-500/50">
                <Clock className="w-3.5 h-3.5" />
                <span>{record.status}</span>
              </span>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl border bg-rose-950/60 border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Prominent Amount Display */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                  {isWithdraw ? 'Withdrawal Amount' : 'Deposit Amount'}
                </div>
                <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-400 tabular-nums mt-1">
                  BDT {Number(record.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-400">
                  {isWithdraw ? 'Payout Method' : 'Payment Method'}
                </div>
                <span className="inline-block mt-1 px-3.5 py-1.5 rounded-xl bg-sky-950/80 border border-sky-500/40 text-sky-300 font-black uppercase text-xs">
                  {record.method}
                </span>
              </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="text-gray-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" /> Username
                </div>
                <div className="font-bold text-white text-sm">{record.username}</div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="text-gray-400 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-amber-400" /> User UID
                </div>
                <div className="font-mono text-gray-200 break-all">{record.userUid}</div>
              </div>

              {isWithdraw ? (
                <>
                  <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1 sm:col-span-2">
                    <div className="text-gray-400 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Recipient Payout Account Number
                    </div>
                    <div className="font-mono font-black text-amber-300 text-base tracking-wider">
                      {record.accountNumber || '—'}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="text-gray-400 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Sender Number
                    </div>
                    <div className="font-mono font-bold text-white text-sm">
                      {record.senderNumber || '—'}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="text-gray-400 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Transaction ID
                    </div>
                    <div className="font-mono font-black text-amber-300 text-sm tracking-wider">
                      {record.trxId || '—'}
                    </div>
                  </div>
                </>
              )}

              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="text-gray-400">Request Submitted</div>
                <div className="text-gray-200">{formatTime(record.createdAt)}</div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="text-gray-400">Token Expires At</div>
                <div className="text-amber-300 font-medium">{formatTime(expiresAt)}</div>
              </div>
            </div>

            {/* Payment Screenshot Preview (Deposit Only) */}
            {!isWithdraw && record.screenshotUrl && (
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-300">Payment Screenshot</span>
                  <a
                    href={record.screenshotUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <span>Open Full Image</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-black/40 p-1">
                  <img
                    src={record.screenshotUrl}
                    alt="Payment Screenshot"
                    className="max-h-72 mx-auto rounded-lg object-contain"
                  />
                </div>
              </div>
            )}

            {/* Confirmation Action Area */}
            <div className="pt-3 border-t border-gray-800 space-y-3">
              {isApproveAction ? (
                <>
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                    {isWithdraw ? (
                      <>
                        Confirming will mark payout of <strong>BDT {record.amount}</strong> to{' '}
                        <strong className="font-mono">{record.accountNumber}</strong> as{' '}
                        <strong>Completed</strong> and invalidate this single-use token permanently.
                      </>
                    ) : (
                      <>
                        Confirming will credit <strong>BDT {record.amount}</strong> to{' '}
                        <strong>{record.username}</strong>, record the transaction in wallet history,
                        and invalidate this approval token permanently.
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleConfirmDecision}
                    className="w-full py-3.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    <span>
                      {isProcessing
                        ? 'Processing Approval...'
                        : isWithdraw
                        ? 'CONFIRM WITHDRAWAL APPROVAL'
                        : 'CONFIRM DEPOSIT APPROVAL'}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200">
                    {isWithdraw ? (
                      <>
                        Confirming rejection will mark this withdrawal as <strong>Rejected</strong>,{' '}
                        refund <strong>BDT {record.amount}</strong> back to{' '}
                        <strong>{record.username}&apos;s</strong> wallet balance, and invalidate this
                        token permanently.
                      </>
                    ) : (
                      <>
                        Confirming rejection will mark this request as <strong>Rejected</strong>{' '}
                        without crediting any wallet balance and will invalidate this token permanently.
                      </>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="admin-reject-reason-input"
                      className="block text-xs text-gray-300 font-medium mb-1"
                    >
                      Rejection Reason (Optional):
                    </label>
                    <input
                      id="admin-reject-reason-input"
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder={
                        isWithdraw
                          ? 'e.g., Recipient wallet limit reached or invalid number'
                          : 'e.g., Transaction ID or screenshot could not be verified'
                      }
                      className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleConfirmDecision}
                    className="w-full py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-rose-600/25 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Ban className="w-4 h-4 stroke-[2.5]" />
                    <span>
                      {isProcessing
                        ? 'Processing Rejection...'
                        : isWithdraw
                        ? 'CONFIRM REJECTION & REFUND'
                        : 'CONFIRM REJECTION'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
