import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowDownRight,
  AlertCircle,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Mail,
} from 'lucide-react';
import { sound } from '../utils/audio';
import { AppSettingsRecord, PostgresWithdrawalRecord } from '../types';
import { FirebaseUser } from '../firebase';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  firebaseUser: FirebaseUser | null;
  playerUid: string;
  username: string;
  onWithdrawSuccess: (withdrawal: PostgresWithdrawalRecord, newBalance?: number) => void;
  appSettings?: AppSettingsRecord;
}

interface EmailNotificationInfo {
  sent: boolean;
  configured: boolean;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  balance,
  firebaseUser,
  playerUid,
  username,
  onWithdrawSuccess,
  appSettings,
}) => {
  const minWithdrawal = appSettings?.minWithdrawal || 500;
  const maxWithdrawal = appSettings?.maxWithdrawal || 25000;

  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>(String(minWithdrawal));
  const [hasEditedAmount, setHasEditedAmount] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [submittedWithdrawal, setSubmittedWithdrawal] =
    useState<PostgresWithdrawalRecord | null>(null);
  const [submittedEmailInfo, setSubmittedEmailInfo] =
    useState<EmailNotificationInfo | null>(null);
  const [draftRequestId, setDraftRequestId] = useState<string>(() =>
    `WTH-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
  );

  useEffect(() => {
    if (!hasEditedAmount) {
      setAmountInput(String(minWithdrawal));
    }
  }, [minWithdrawal, hasEditedAmount]);

  useEffect(() => {
    if (isOpen && !submittedWithdrawal) {
      setDraftRequestId(
        `WTH-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      );
    }
  }, [isOpen, submittedWithdrawal]);

  if (!isOpen) return null;

  const numericAmount = Math.max(0, Number(amountInput) || 0);

  const handleCloseModal = () => {
    setSubmittedWithdrawal(null);
    setSubmittedEmailInfo(null);
    setErrorMsg('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanAccount = accountNumber.trim().replace(/[\s-]/g, '');

    if (!Number.isFinite(numericAmount) || numericAmount < minWithdrawal) {
      setErrorMsg(`নূন্যতম উইথড্র ৳${minWithdrawal}!`);
      return;
    }
    if (numericAmount > maxWithdrawal) {
      setErrorMsg(`সর্বোচ্চ উইথড্র ৳${maxWithdrawal}!`);
      return;
    }
    if (numericAmount > balance) {
      setErrorMsg('আপনার অ্যাকাউন্টে পর্যাপ্ত উত্তোলনযোগ্য ব্যালেন্স নেই!');
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(cleanAccount)) {
      setErrorMsg('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)!');
      return;
    }

    setIsProcessing(true);
    sound.playClick();

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      } else {
        headers['x-player-uid'] = playerUid;
        headers['x-player-name'] = encodeURIComponent(username || 'খেলোয়াড়_২২');
      }

      const res = await fetch('/api/withdraw/request', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          requestCode: draftRequestId,
          method: method.toLowerCase(),
          paymentMethod: method.toLowerCase(),
          amount: numericAmount,
          accountNumber: cleanAccount,
        }),
      });

      const data = await res.json();
      setIsProcessing(false);

      if (!res.ok || !data.success || !data.withdrawal) {
        setErrorMsg(data.message || 'উত্তোলন প্রক্রিয়া ব্যর্থ হয়েছে!');
        sound.playCrash();
        return;
      }

      sound.playWinChime();
      const withdrawalRecord = data.withdrawal as PostgresWithdrawalRecord;
      setSubmittedWithdrawal(withdrawalRecord);
      setSubmittedEmailInfo(data.emailNotification || null);
      onWithdrawSuccess(
        withdrawalRecord,
        typeof data.newBalance === 'number' ? data.newBalance : undefined
      );
      setAccountNumber('');
    } catch {
      setIsProcessing(false);
      setErrorMsg('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      sound.playCrash();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] border border-gray-800 rounded-3xl max-w-md w-full p-4 sm:p-6 text-white shadow-2xl relative my-auto animate-fade-in">
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-full bg-gray-800/80 hover:bg-gray-700 transition-colors cursor-pointer"
          aria-label="Close Withdraw Modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between gap-2 mb-4 pr-9">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <ArrowDownRight className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate">টাকা উত্তোলন (Withdraw)</h2>
              <p className="text-xs text-gray-400 truncate">
                ইনস্ট্যান্ট পেমেন্ট · <span className="font-mono text-emerald-400/90">{draftRequestId}</span>
              </p>
            </div>
          </div>
          <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
            ৳{minWithdrawal.toLocaleString('en-US')}–৳{maxWithdrawal.toLocaleString('en-US')}
          </span>
        </div>

        {submittedWithdrawal ? (
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 space-y-3 text-center my-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 mb-1.5">
                Status: Pending Approval
              </span>
              <h3 className="text-base font-black text-white">
                উত্তোলন আবেদন জমা হয়েছে!
              </h3>
              <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                Request ID:{' '}
                <strong className="text-amber-300 font-mono">
                  {submittedWithdrawal.requestCode}
                </strong>
                <br />
                পরিমাণ:{' '}
                <strong className="text-emerald-400 font-mono">
                  ৳{Number(submittedWithdrawal.amount).toLocaleString('en-US')}
                </strong>{' '}
                · মেথড:{' '}
                <strong className="uppercase">{submittedWithdrawal.method}</strong>
                <br />
                প্রাপক নম্বর:{' '}
                <strong className="font-mono">{submittedWithdrawal.accountNumber}</strong>
                <br />
                ব্যালেন্স রিজার্ভ করা হয়েছে। অ্যাডমিন যাচাই করে Approve করলে পেআউট সম্পন্ন হবে।
              </p>
            </div>

            {submittedEmailInfo && (
              <div
                className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 text-left ${
                  submittedEmailInfo.sent
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : 'bg-slate-950 border-slate-700 text-gray-300'
                }`}
              >
                <Mail className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  {submittedEmailInfo.sent
                    ? 'ভেরিফিকেশন সিস্টেমে অটোমেটিক অ্যাপ্রুভাল নোটিফিকেশন পাঠানো হয়েছে।'
                    : 'আবেদনটি নিরাপদভাবে সংরক্ষিত হয়েছে এবং যাচাই প্রক্রিয়ায় রয়েছে।'}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleCloseModal}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              ঠিক আছে
            </button>
          </div>
        ) : (
          <>
            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 mb-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">উত্তোলনযোগ্য ব্যালেন্স:</span>
                <span className="font-mono font-bold text-amber-400 text-base tabular-nums">
                  ৳ {balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/80">
                <span className="text-gray-400">উত্তোলনের পর সম্ভাব্য ব্যালেন্স:</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    balance - numericAmount < 0 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  ৳ {Math.max(0, balance - numericAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Method Selector */}
              <div>
                <label className="text-xs text-gray-300 font-medium mb-1.5 block">
                  উইথড্র মাধ্যম:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['bKash', 'Nagad', 'Rocket'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMethod(m);
                        sound.playClick();
                      }}
                      className={`min-h-[42px] py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        method === m
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-gray-400 hover:border-slate-700'
                      }`}
                    >
                      {m === 'bKash' ? 'বিকাশ' : m === 'Nagad' ? 'নগদ' : 'রকেট'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account Number */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-gray-300 font-medium block">
                    {method} ব্যক্তিগত ওয়ালেট নম্বর:
                  </label>
                  {/^01[3-9]\d{8}$/.test(accountNumber) ? (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> সঠিক নম্বর
                    </span>
                  ) : accountNumber.length > 0 ? (
                    <span className="text-[10px] text-amber-300 font-mono">
                      {accountNumber.length}/11 ডিজিট
                    </span>
                  ) : null}
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="01XXXXXXXXX"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 11));
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>

              {/* Amount */}
              <div>
                <div className="flex items-center justify-between text-xs text-gray-300 font-medium mb-1">
                  <span>টাকার পরিমাণ (নূন্যতম ৳{minWithdrawal}):</span>
                  <span className="text-amber-400 font-mono font-bold">৳ {numericAmount.toLocaleString('en-US')}</span>
                </div>
                <input
                  type="number"
                  min={minWithdrawal}
                  max={Math.min(maxWithdrawal, Math.max(minWithdrawal, balance))}
                  step={50}
                  value={amountInput}
                  onChange={(e) => {
                    setHasEditedAmount(true);
                    setAmountInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                  required
                />
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {Array.from(new Set([minWithdrawal, 500, 1000, 2000, 5000].filter((v) => v >= minWithdrawal && v <= maxWithdrawal)))
                    .sort((a, b) => a - b)
                    .map((val) => (
                      <button
                        key={val}
                        type="button"
                        disabled={val > balance}
                        onClick={() => {
                          setHasEditedAmount(true);
                          setAmountInput(String(val));
                          sound.playClick();
                        }}
                        className="min-h-[38px] px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-mono font-bold text-gray-300 disabled:opacity-40 cursor-pointer"
                      >
                        ৳{val}
                      </button>
                    ))}
                  <button
                    type="button"
                    disabled={balance < minWithdrawal}
                    onClick={() => {
                      setHasEditedAmount(true);
                      setAmountInput(String(Math.floor(balance)));
                      sound.playClick();
                    }}
                    className="min-h-[38px] px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg text-xs font-bold text-amber-300 disabled:opacity-40 cursor-pointer"
                  >
                    সব ব্যালেন্স
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/40 border border-rose-900/60 p-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[11px] text-gray-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  আবেদন করার সাথে সাথে ব্যালেন্স রিজার্ভ হবে এবং অ্যাডমিন অনুমোদনের পর পেআউট চূড়ান্ত হবে। বাতিল হলে টাকা ওয়ালেটে ফেরত আসবে।
                </span>
              </div>

              <button
                type="submit"
                disabled={isProcessing || balance < minWithdrawal}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>উত্তোলন প্রসেসিং...</span>
                  </>
                ) : (
                  <span>উত্তোলন নিশ্চিত করুন (৳{numericAmount})</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
