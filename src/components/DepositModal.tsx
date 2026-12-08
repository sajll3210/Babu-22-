import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  Upload,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { PaymentMethodType, AppSettingsRecord, PostgresDepositRecord } from '../types';
import { FirebaseUser, uploadDepositScreenshot } from '../firebase';
import { sound } from '../utils/audio';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  firebaseUser: FirebaseUser | null;
  playerUid: string;
  username: string;
  myDeposits?: PostgresDepositRecord[];
  onDepositSubmitted: (deposit: PostgresDepositRecord) => void;
  usedTrxIds?: string[];
  appSettings?: AppSettingsRecord;
  insufficientFundsMsg?: string | null;
}

interface PaymentOption {
  id: PaymentMethodType;
  nameBn: string;
  number: string;
  type: string;
  instructions: string[];
  bgColor: string;
  textColor: string;
  borderColor: string;
}

interface EmailNotificationInfo {
  sent: boolean;
  configured: boolean;
  reason?: string;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  firebaseUser,
  playerUid,
  username,
  myDeposits = [],
  onDepositSubmitted,
  usedTrxIds = [],
  appSettings,
  insufficientFundsMsg,
}) => {
  const paymentMethods: PaymentOption[] = [
    {
      id: 'bkash',
      nameBn: 'বিকাশ (bKash)',
      number: appSettings?.bkashNumber || '01889-421782',
      type: 'Send Money / Cash Out',
      instructions: [
        'বিকাশ অ্যাপ খুলুন অথবা *247# ডায়াল করুন।',
        'উপরের নম্বরে সঠিক পরিমাণ টাকা Send Money / Cash Out করুন।',
        'সফল লেনদেনের স্ক্রিনশট, প্রেরক নম্বর ও Transaction ID (TrxID) নিচে জমা দিন।',
      ],
      bgColor: 'bg-pink-50 dark:bg-pink-950/40',
      textColor: 'text-pink-700 dark:text-pink-400',
      borderColor: 'border-pink-300 dark:border-pink-500/40',
    },
    {
      id: 'nagad',
      nameBn: 'নগদ (Nagad)',
      number: appSettings?.nagadNumber || '01712-984321',
      type: 'Send Money / Cash Out',
      instructions: [
        'নগদ অ্যাপ খুলুন অথবা *167# ডায়াল করুন।',
        'উপরের নম্বরে নির্ধারিত পরিমাণ টাকা পাঠান।',
        'পেমেন্ট স্ক্রিনশট, নগদ মোবাইল নম্বর এবং Transaction ID (TrxID) লিখে সাবমিট করুন।',
      ],
      bgColor: 'bg-orange-50 dark:bg-orange-950/40',
      textColor: 'text-orange-700 dark:text-orange-400',
      borderColor: 'border-orange-300 dark:border-orange-500/40',
    },
    {
      id: 'rocket',
      nameBn: 'রকেট (Rocket)',
      number: appSettings?.rocketNumber || '01911-345678-9',
      type: 'Send Money / Cash Out',
      instructions: [
        'রকেট অ্যাপ খুলুন অথবা *322# ডায়াল করুন।',
        'উপরের রকেট অ্যাকাউন্ট নম্বরে টাকা ট্রান্সফার করুন।',
        'রকেট প্রেরক মোবাইল নম্বর, Transaction ID ও পেমেন্ট স্ক্রিনশট দিন।',
      ],
      bgColor: 'bg-purple-50 dark:bg-purple-950/40',
      textColor: 'text-purple-700 dark:text-purple-400',
      borderColor: 'border-purple-300 dark:border-purple-500/40',
    },
  ];

  const minDeposit = appSettings?.minDeposit || 200;
  const maxDeposit = appSettings?.maxDeposit || 50000;

  const [selectedMethodId, setSelectedMethodId] = useState<PaymentMethodType>('bkash');
  const selectedMethod =
    paymentMethods.find((m) => m.id === selectedMethodId) || paymentMethods[0];

  const [amountInput, setAmountInput] = useState<string>('1000');
  const [senderNumber, setSenderNumber] = useState<string>('');
  const [trxId, setTrxId] = useState<string>('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [uploadedScreenshotUrl, setUploadedScreenshotUrl] = useState<string>('');
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submittedDeposit, setSubmittedDeposit] = useState<PostgresDepositRecord | null>(null);
  const [submittedEmailInfo, setSubmittedEmailInfo] = useState<EmailNotificationInfo | null>(null);
  const [draftRequestId, setDraftRequestId] = useState<string>(() =>
    `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
  );
  const previewUrlRef = useRef<string>('');

  const quickPresets = Array.from(
    new Set([minDeposit, 500, 1000, 2500, 5000, 10000].filter((v) => v >= minDeposit && v <= maxDeposit))
  ).sort((a, b) => a - b);

  useEffect(() => {
    if (isOpen && !submittedDeposit) {
      setDraftRequestId(
        `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      );
      setAmountInput((prev) => {
        const parsed = Number(prev);
        if (!Number.isFinite(parsed) || parsed < minDeposit) {
          return String(Math.max(minDeposit, 1000));
        }
        return prev;
      });
    }
  }, [isOpen, submittedDeposit, minDeposit]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = '';
      }
    };
  }, []);

  if (!isOpen) return null;

  const numericAmount = Number(amountInput) || 0;

  const checkIsTrxUsed = (id: string): boolean => {
    const formatted = id.trim().toUpperCase();
    if (!formatted) return false;
    if (usedTrxIds && usedTrxIds.some((t) => t.toUpperCase() === formatted)) {
      return true;
    }
    if (myDeposits.some((d) => d.trxId.toUpperCase() === formatted)) {
      return true;
    }
    return false;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedMethod.number.replace(/-/g, ''));
    setCopied(true);
    sound.playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClearScreenshot = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setScreenshotFile(null);
    setScreenshotPreview('');
    setUploadedScreenshotUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setErrorMsg('শুধুমাত্র PNG, JPG, WEBP বা GIF পেমেন্ট স্ক্রিনশট ছবি আপলোড করুন।');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('পেমেন্ট স্ক্রিনশটের সাইজ সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।');
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    setScreenshotFile(file);
    const localPreviewUrl = URL.createObjectURL(file);
    previewUrlRef.current = localPreviewUrl;
    setScreenshotPreview(localPreviewUrl);
    setUploadedScreenshotUrl('');
    setIsUploadingScreenshot(true);

    try {
      const url = await uploadDepositScreenshot(file, playerUid, username);
      setUploadedScreenshotUrl(url);
      sound.playClick();
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'স্ক্রিনশট আপলোড ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
      handleClearScreenshot();
    } finally {
      setIsUploadingScreenshot(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (Number.isNaN(numericAmount) || numericAmount < minDeposit) {
      setErrorMsg(`নূন্যতম ডিপোজিট ৳${minDeposit}!`);
      return;
    }
    if (numericAmount > maxDeposit) {
      setErrorMsg(`সর্বোচ্চ ডিপোজিট ৳${maxDeposit}!`);
      return;
    }

    const cleanSender = senderNumber.trim().replace(/[\s-]/g, '');
    if (!/^01[3-9]\d{8}$/.test(cleanSender)) {
      setErrorMsg('সঠিক ১১ ডিজিটের প্রেরক মোবাইল নম্বর (Sender Mobile Number) দিন (যেমন: 017XXXXXXXX)!');
      return;
    }

    const cleanTrx = trxId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleanTrx || cleanTrx.length < 6) {
      setErrorMsg('লেনদেনের সঠিক ট্রানজেকশন আইডি (Transaction ID) দিন (নূন্যতম ৬ অক্ষর)!');
      return;
    }

    if (checkIsTrxUsed(cleanTrx)) {
      setErrorMsg(
        `এই ট্রানজেকশন আইডি (${cleanTrx}) ইতিপূর্বে ব্যবহার করা হয়েছে! অনুগ্রহ করে নতুন TrxID দিন।`
      );
      sound.playCrash();
      return;
    }

    if (isUploadingScreenshot) {
      setErrorMsg('পেমেন্ট স্ক্রিনশট আপলোড হচ্ছে, অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন।');
      return;
    }

    let finalScreenshotUrl = uploadedScreenshotUrl;
    if (!finalScreenshotUrl && screenshotFile) {
      setIsUploadingScreenshot(true);
      try {
        finalScreenshotUrl = await uploadDepositScreenshot(screenshotFile, playerUid, username);
        setUploadedScreenshotUrl(finalScreenshotUrl);
      } catch (err: any) {
        setIsUploadingScreenshot(false);
        setErrorMsg(err?.message || 'পেমেন্ট স্ক্রিনশট আপলোড ব্যর্থ হয়েছে!');
        return;
      }
      setIsUploadingScreenshot(false);
    }

    if (!finalScreenshotUrl) {
      setErrorMsg('অনুগ্রহ করে আপনার পেমেন্টের স্ক্রিনশট (Payment Screenshot) আপলোড করুন!');
      return;
    }

    setIsSubmitting(true);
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

      const res = await fetch('/api/deposit/request', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          requestCode: draftRequestId,
          method: selectedMethod.id,
          paymentMethod: selectedMethod.id,
          amount: numericAmount,
          senderNumber: cleanSender,
          trxId: cleanTrx,
          transactionId: cleanTrx,
          screenshotUrl: finalScreenshotUrl,
        }),
      });

      const data = await res.json();
      setIsSubmitting(false);

      if (!res.ok || !data.success || !data.deposit) {
        setErrorMsg(data.message || 'ডিপোজিট রিকোয়েস্ট প্রক্রিয়া ব্যর্থ হয়েছে!');
        sound.playCrash();
        return;
      }

      sound.playWinChime();
      setSubmittedDeposit(data.deposit as PostgresDepositRecord);
      setSubmittedEmailInfo(data.emailNotification || null);
      onDepositSubmitted(data.deposit as PostgresDepositRecord);
      setTrxId('');
      setSenderNumber('');
      handleClearScreenshot();
    } catch {
      setIsSubmitting(false);
      setErrorMsg('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      sound.playCrash();
    }
  };

  const handleCloseModal = () => {
    setSubmittedDeposit(null);
    setSubmittedEmailInfo(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] border border-gray-800 rounded-3xl max-w-md w-full p-4 sm:p-6 text-white shadow-2xl relative my-auto animate-fade-in max-h-[92vh] overflow-y-auto">
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-full bg-gray-800/80 hover:bg-gray-700 transition-colors cursor-pointer"
          aria-label="Close Deposit Modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4 pr-9">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate">ম্যানুয়াল ডিপোজিট (Deposit)</h2>
              <p className="text-xs text-gray-400 truncate">
                bKash · Nagad · Rocket · <span className="font-mono text-amber-400/90">{draftRequestId}</span>
              </p>
            </div>
          </div>
          <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300">
            ৳{minDeposit.toLocaleString('en-US')}–৳{maxDeposit.toLocaleString('en-US')}
          </span>
        </div>

        {/* Insufficient Balance Alert Banner */}
        {insufficientFundsMsg && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/70 flex items-start gap-2.5 shadow-lg dark:shadow-rose-950/50"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-black text-rose-700 dark:text-rose-300 tracking-wide">
                অপর্যাপ্ত ব্যালেন্স · Insufficient Balance
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-100/90 mt-0.5 leading-relaxed">
                {insufficientFundsMsg}
              </p>
            </div>
          </div>
        )}

        {submittedDeposit ? (
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/40 space-y-3 text-center my-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 mb-1.5">
                Status: Pending
              </span>
              <h3 className="text-base font-black text-white">
                ডিপোজিট রিকোয়েস্ট &apos;Pending&apos; হিসেবে জমা হয়েছে!
              </h3>
              <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                Request ID: <strong className="text-amber-300 font-mono">{submittedDeposit.requestCode}</strong>
                <br />
                পরিমাণ: <strong className="text-emerald-400 font-mono">৳{submittedDeposit.amount}</strong> ·{' '}
                মেথড: <strong className="uppercase">{submittedDeposit.method}</strong>
                <br />
                প্রেরক: <strong className="font-mono">{submittedDeposit.senderNumber}</strong> · TrxID:{' '}
                <strong className="text-amber-300 font-mono">{submittedDeposit.trxId}</strong>
                <br />
                অ্যাডমিন ইমেইলের মাধ্যমে যাচাই করে Approve করলেই আপনার ওয়ালেট ব্যালেন্স আপডেট হবে।
              </p>
            </div>

            {submittedDeposit.screenshotUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 p-1.5">
                <img
                  src={submittedDeposit.screenshotUrl}
                  alt="Submitted Payment Screenshot"
                  className="max-h-32 mx-auto rounded-lg object-contain"
                />
              </div>
            )}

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
                    ? 'অ্যাডমিনের ইমেইলে অ্যাপ্রুভাল নোটিফিকেশন পাঠানো হয়েছে।'
                    : `রিকোয়েস্ট সংরক্ষিত হয়েছে, তবে সার্ভার ইমেইল পাঠানো যায়নি (${submittedEmailInfo.reason || 'Email config pending'})।`}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSubmittedDeposit(null);
                  setSubmittedEmailInfo(null);
                  setDraftRequestId(
                    `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
                  );
                }}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 cursor-pointer"
              >
                নতুন ডিপোজিট
              </button>
              <button
                type="button"
                onClick={handleCloseModal}
                className="py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Payment Method Selector */}
            <div className="mb-4">
              <label className="text-xs text-gray-300 font-medium mb-1.5 block">
                পেমেন্ট মেথড বেছে নিন:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      setSelectedMethodId(method.id);
                      sound.playClick();
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedMethod.id === method.id
                        ? `${method.bgColor} ${method.borderColor} ring-1 ring-amber-500/50 shadow-md`
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className={`text-xs font-bold ${method.textColor}`}>{method.nameBn}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5 truncate">{method.type}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Number & Instructions */}
            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 mb-4 space-y-2.5">
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
                <div className="py-1 px-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ১. নম্বর কপি
                </div>
                <div className="py-1 px-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                  ২. টাকা পাঠান
                </div>
                <div className="py-1 px-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                  ৩. প্রমাণ জমা দিন
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>অ্যাডমিন পেমেন্ট নম্বর ({selectedMethod.nameBn}):</span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> যাচাইকৃত
                </span>
              </div>
              <div className="flex items-center justify-between bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 gap-2">
                <span className="font-mono font-bold text-amber-400 text-sm tracking-wide">
                  {selectedMethod.number}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`flex items-center gap-1 text-xs min-h-[36px] px-2.5 py-1 rounded-lg transition-colors border cursor-pointer shrink-0 ${
                    copied
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-bold">কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-amber-400" />
                      <span>কপি করুন</span>
                    </>
                  )}
                </button>
              </div>
              <ol className="text-[11px] text-gray-300 bg-slate-900/60 p-2.5 rounded-xl space-y-1 list-decimal list-inside">
                {selectedMethod.instructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Amount Input + Presets */}
              <div>
                <div className="flex items-center justify-between text-xs text-gray-300 font-medium mb-1.5">
                  <label htmlFor="deposit-amount-input">
                    ডিপোজিট পরিমাণ / Amount (৳{minDeposit} - ৳{maxDeposit}) *
                  </label>
                  <span className="text-amber-400 font-mono font-bold">৳ {numericAmount.toLocaleString('en-US')}</span>
                </div>
                <input
                  id="deposit-amount-input"
                  type="number"
                  min={minDeposit}
                  max={maxDeposit}
                  step={1}
                  placeholder="টাকার পরিমাণ লিখুন (যেমন: 1000)"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-mono mb-2"
                  required
                />
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {quickPresets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setAmountInput(String(val));
                        sound.playClick();
                        if (errorMsg) setErrorMsg('');
                      }}
                      className={`min-h-[38px] py-1.5 text-xs font-mono font-semibold rounded-lg border transition-all cursor-pointer ${
                        numericAmount === val
                          ? 'bg-amber-500 text-black border-amber-500 font-bold'
                          : 'bg-slate-900 border-slate-800 text-gray-300 hover:bg-slate-800'
                      }`}
                    >
                      ৳{val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sender Mobile Number */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="deposit-sender-input"
                    className="text-xs text-gray-300 font-medium block"
                  >
                    প্রেরকের মোবাইল নম্বর (Sender Mobile Number) *
                  </label>
                  {/^01[3-9]\d{8}$/.test(senderNumber) ? (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> সঠিক ১১ ডিজিট
                    </span>
                  ) : senderNumber.length > 0 ? (
                    <span className="text-[10px] text-amber-300 font-mono">
                      {senderNumber.length}/11 ডিজিট
                    </span>
                  ) : null}
                </div>
                <input
                  id="deposit-sender-input"
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="017XXXXXXXX"
                  value={senderNumber}
                  onChange={(e) => {
                    setSenderNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 11));
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>

              {/* Transaction ID */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="deposit-trx-input"
                    className="text-xs text-gray-300 font-medium block"
                  >
                    ট্রানজেকশন আইডি (Transaction ID) *
                  </label>
                  <span className="text-[10px] text-amber-400 font-medium">
                    (একক ব্যবহারযোগ্য)
                  </span>
                </div>
                <input
                  id="deposit-trx-input"
                  type="text"
                  placeholder="যেমন: 9H7B3R92AB"
                  value={trxId}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase().replace(/\s+/g, '');
                    setTrxId(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full bg-slate-950 border rounded-xl px-3 py-2 text-sm text-amber-300 uppercase tracking-wider focus:outline-none font-mono ${
                    checkIsTrxUsed(trxId) && trxId.length >= 6
                      ? 'border-rose-500 ring-1 ring-rose-500 text-rose-300'
                      : 'border-slate-800 focus:border-amber-500'
                  }`}
                  required
                />
                {checkIsTrxUsed(trxId) && trxId.length >= 6 && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    এই TrxID ইতিপূর্বে ব্যবহার করা হয়েছে! অনুগ্রহ করে নতুন TrxID দিন।
                  </p>
                )}
              </div>

              {/* Payment Screenshot Upload */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="deposit-screenshot-input"
                    className="text-xs text-gray-300 font-medium block"
                  >
                    পেমেন্ট স্ক্রিনশট (Payment Screenshot) *
                  </label>
                  <span className="text-[10px] text-gray-400">PNG / JPG / WEBP (Max 5MB)</span>
                </div>
                <input
                  ref={fileInputRef}
                  id="deposit-screenshot-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileSelected}
                  className="hidden"
                />

                {!screenshotPreview ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-4 rounded-2xl border-2 border-dashed border-slate-700 hover:border-amber-500/70 bg-slate-950/70 hover:bg-slate-900/80 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-gray-200">
                      পেমেন্ট স্ক্রিনশট আপলোড করুন
                    </div>
                    <div className="text-[10px] text-gray-400">
                      টাকা পাঠানোর রসিদ / স্ক্রিনশট নির্বাচন করতে ক্লিক করুন
                    </div>
                  </button>
                ) : (
                  <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shrink-0 flex items-center justify-center">
                      <img
                        src={screenshotPreview}
                        alt="Payment Screenshot Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                        <ImageIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{screenshotFile?.name || 'screenshot.png'}</span>
                      </div>
                      <div className="text-[11px] mt-1">
                        {isUploadingScreenshot ? (
                          <span className="text-amber-300 flex items-center gap-1">
                            <Clock className="w-3 h-3 animate-spin" /> আপলোড হচ্ছে...
                          </span>
                        ) : uploadedScreenshotUrl ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> স্ক্রিনশট আপলোড সম্পন্ন
                          </span>
                        ) : (
                          <span className="text-gray-400">প্রস্তুত</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearScreenshot}
                      disabled={isUploadingScreenshot}
                      className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30 cursor-pointer disabled:opacity-40"
                      title="স্ক্রিনশট পরিবর্তন করুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/40 border border-rose-900/60 p-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || isUploadingScreenshot}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>রিকোয়েস্ট জমা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Submit Deposit Request (৳{numericAmount})</span>
                  </>
                )}
              </button>
            </form>
          </>
        )}

        {/* Recent Deposit Requests Status List */}
        {myDeposits.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-800 space-y-2">
            <div className="text-xs font-bold text-gray-300 flex items-center justify-between">
              <span>সাম্প্রতিক ডিপোজিট রিকোয়েস্ট</span>
              <span className="text-[10px] text-gray-400 font-normal">
                সর্বশেষ {Math.min(5, myDeposits.length)} টি
              </span>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {myDeposits.slice(0, 5).map((dep) => (
                <div
                  key={dep.id}
                  className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-white">
                        ৳{Number(dep.amount).toLocaleString('en-US')}
                      </span>
                      <span className="text-[10px] uppercase text-gray-400">({dep.method})</span>
                    </div>
                    <div className="text-[10px] font-mono text-amber-300/90 truncate">
                      TrxID: {dep.trxId}
                    </div>
                    {dep.status === 'rejected' && dep.rejectionReason && (
                      <div className="text-[10px] text-rose-300 truncate">
                        কারণ: {dep.rejectionReason}
                      </div>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                      dep.status === 'pending'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                        : dep.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {dep.status === 'pending' && <Clock className="w-2.5 h-2.5" />}
                    {dep.status === 'approved' && <CheckCircle2 className="w-2.5 h-2.5" />}
                    {dep.status === 'rejected' && <XCircle className="w-2.5 h-2.5" />}
                    {dep.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
