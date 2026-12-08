import React, { useEffect, useState } from 'react';
import {
  X,
  AlertTriangle,
  Wallet,
  Loader2,
  ServerCog,
  Disc,
  Coins,
  ArrowRight,
} from 'lucide-react';
import { sound } from '../utils/audio';

export interface SlotRouletteTarget {
  title: string;
  image?: string;
  gameKind: 'slots' | 'roulette';
  provider?: string;
}

interface SlotRouletteStatusModalProps {
  target: SlotRouletteTarget | null;
  balance: number;
  onClose: () => void;
  onOpenDeposit: (insufficientMsg: string) => void;
}

export const SlotRouletteStatusModal: React.FC<SlotRouletteStatusModalProps> = ({
  target,
  balance,
  onClose,
  onOpenDeposit,
}) => {
  const [phase, setPhase] = useState<'loading' | 'maintenance'>('loading');
  const [progress, setProgress] = useState<number>(18);

  const isInsufficient = balance < 10;

  useEffect(() => {
    if (!target || isInsufficient) {
      setPhase('loading');
      setProgress(18);
      return;
    }

    setPhase('loading');
    setProgress(18);

    const step1 = window.setTimeout(() => setProgress(62), 350);
    const step2 = window.setTimeout(() => setProgress(94), 950);
    const done = window.setTimeout(() => {
      setProgress(100);
      setPhase('maintenance');
    }, 1550);

    return () => {
      window.clearTimeout(step1);
      window.clearTimeout(step2);
      window.clearTimeout(done);
    };
  }, [target, isInsufficient]);

  if (!target) {
    return null;
  }

  const categoryBadgeText =
    target.gameKind === 'roulette' ? 'All Roulette' : 'All Slots';

  const insufficientMessage = `অপর্যাপ্ত ব্যালেন্স — "${target.title}" গেমটি খেলতে আপনার অ্যাকাউন্টে কমপক্ষে ৳১০.০০ থাকতে হবে! অনুগ্রহ করে ডিপোজিট করুন।`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={target.title}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          sound.playClick();
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md my-auto rounded-2xl border border-slate-200 dark:border-amber-500/35 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white shadow-2xl overflow-hidden animate-scale-in">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          aria-label="বন্ধ করুন"
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Game Header Strip */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-slate-200 dark:border-gray-800/90 pr-14">
          <div className="w-14 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-gray-700 bg-slate-950 shrink-0 shadow-md">
            {target.image ? (
              <img
                src={target.image}
                alt={target.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-amber-400">
                {target.gameKind === 'roulette' ? (
                  <Disc className="w-6 h-6" />
                ) : (
                  <Coins className="w-6 h-6" />
                )}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                target.gameKind === 'roulette'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
              }`}
            >
              {target.gameKind === 'roulette' ? (
                <Disc className="w-3 h-3" />
              ) : (
                <Coins className="w-3 h-3" />
              )}
              <span>{categoryBadgeText}</span>
            </span>
            <h3 className="text-base sm:text-lg font-black truncate mt-1">
              {target.title}
            </h3>
            {target.provider && (
              <p className="text-xs text-slate-500 dark:text-gray-400 truncate">
                {target.provider}
              </p>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 text-center">
          {isInsufficient ? (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-lg shadow-rose-500/10">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400">
                  অপর্যাপ্ত ব্যালেন্স
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                  এই গেমটি খেলতে আপনার অ্যাকাউন্টে কমপক্ষে{' '}
                  <strong className="text-slate-900 dark:text-amber-300">৳10.00</strong>{' '}
                  থাকতে হবে। আপনার বর্তমান ব্যালেন্স ১০ টাকার নিচে রয়েছে।
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-gray-700 text-xs sm:text-sm font-bold tabular-nums">
                <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-slate-600 dark:text-gray-300">বর্তমান ব্যালেন্স:</span>
                <span className="text-rose-600 dark:text-rose-400 font-black">
                  ৳{balance.toFixed(2)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenDeposit(insufficientMessage);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 cursor-pointer transition-all active:scale-[0.98]"
                >
                  <span>এখনই ডিপোজিট করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-gray-200 font-bold text-sm cursor-pointer transition-colors"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          ) : phase === 'loading' ? (
            <div className="space-y-4 py-2">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-lg shadow-amber-500/15">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-300 tracking-wide">
                  লোডিং....
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300">
                  গেম সার্ভারের সাথে সংযোগ করা হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...
                </p>
              </div>

              {/* Smooth Loading Progress Bar */}
              <div className="w-full max-w-xs mx-auto">
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500 transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] font-mono font-bold text-slate-500 dark:text-amber-200/80 tabular-nums">
                  {progress}%
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-1">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/45 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-lg shadow-amber-500/15">
                <ServerCog className="w-8 h-8 animate-pulse" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  <span>লোডিং সম্পন্ন · সার্ভার আপডেট</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-amber-300">
                  সার্ভারের কাজ চলমান....
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                  দুঃখিত! এই মুহূর্তে <strong className="text-slate-900 dark:text-white">{target.title}</strong> গেমের সার্ভারের কাজ চলমান রয়েছে। খুব শীঘ্রই গেমটি সবার জন্য চালু হবে, অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 cursor-pointer transition-all active:scale-[0.98]"
              >
                ঠিক আছে (ফিরে যান)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
