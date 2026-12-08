import React, { useState } from 'react';
import { Crown, Trophy, Lock, Sparkles, ArrowRight, RotateCw, Clock, Coins } from 'lucide-react';
import { sound } from '../utils/audio';
import { formatDailySpinCountdown } from './DailySpinModal';
import type { JackpotSpinFeatureConfig } from '../types';
import { DEFAULT_JACKPOT_SPIN_CONFIG } from '../data/featureDefaults';

export const JACKPOT_WHEEL_IMAGE = '/assets/aistudio/Glowing_Golden_Good_Luck_Money_Wheel_d69f3ddb.png';

interface JackpotSpinTopSectionProps {
  onOpenJackpotSpin: () => void;
  hasMinDeposit: boolean;
  currentBalance: number;
  minDepositRequired?: number;
  remainingMs?: number;
  config?: JackpotSpinFeatureConfig;
}

const PRIZE_TONES = [
  'from-rose-600 to-red-700 border-amber-300 text-yellow-200',
  'from-amber-500 to-orange-600 border-yellow-200 text-slate-950',
  'from-blue-600 to-indigo-700 border-amber-300/80 text-white',
  'from-emerald-600 to-teal-700 border-amber-300/80 text-white',
  'from-purple-600 to-fuchsia-700 border-amber-300/80 text-white',
  'from-amber-400 to-yellow-500 border-yellow-200 text-slate-950',
];

export const JackpotSpinTopSection: React.FC<JackpotSpinTopSectionProps> = ({
  onOpenJackpotSpin,
  hasMinDeposit,
  currentBalance,
  minDepositRequired,
  remainingMs = 0,
  config = DEFAULT_JACKPOT_SPIN_CONFIG,
}) => {
  const [imgError, setImgError] = useState(false);
  if (!config.isActive) return null;

  const isCooldownActive = remainingMs > 0;
  const countdownText = formatDailySpinCountdown(remainingMs);
  const reqDeposit = minDepositRequired ?? config.minDepositRequired ?? 500;
  const wheelImg = config.wheelImage || JACKPOT_WHEEL_IMAGE;
  const prizeList =
    config.previewPrizes && config.previewPrizes.length > 0
      ? config.previewPrizes
      : DEFAULT_JACKPOT_SPIN_CONFIG.previewPrizes;

  return (
    <section
      aria-label={config.title || 'জ্যাকপট স্পিন'}
      className="my-2 sm:my-2.5"
    >
      <div className="relative w-full min-h-[208px] py-3 sm:py-0 sm:h-72 rounded-2xl border-2 border-amber-400/75 dark:border-amber-400/70 bg-gradient-to-r from-[#fff8eb] via-white to-[#fff2d6] dark:from-[#180f04] dark:via-[#0b0d15] dark:to-[#1d1104] shadow-lg shadow-amber-500/15 dark:shadow-[0_14px_40px_rgba(245,158,11,0.22)] overflow-hidden px-2.5 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-6 transition-colors">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 top-1/2 -translate-y-1/2 w-56 sm:w-80 h-56 sm:h-80 rounded-full bg-amber-400/15 dark:bg-amber-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 bottom-0 w-48 sm:w-72 h-40 sm:h-56 rounded-full bg-yellow-400/10 dark:bg-amber-400/10 blur-3xl"
        />

        {/* Left: Continuously Rotating Circular Good Luck Money Wheel */}
        <div className="relative shrink-0 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute -top-1.5 sm:-top-2 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)]"
          >
            <div className="w-0 h-0 border-l-[7px] sm:border-l-[10px] border-l-transparent border-r-[7px] sm:border-r-[10px] border-r-transparent border-t-[13px] sm:border-t-[18px] border-t-amber-400" />
          </div>

          <button
            type="button"
            data-keep-dark="true"
            onClick={() => {
              sound.playClick();
              onOpenJackpotSpin();
            }}
            aria-label="জ্যাকপট স্পিন চাকা ঘোরান"
            className="group relative w-28 h-28 sm:w-56 sm:h-56 md:w-60 md:h-60 rounded-full p-1 sm:p-1.5 bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)] sm:shadow-[0_0_28px_rgba(245,158,11,0.55)] hover:shadow-[0_0_38px_rgba(251,191,36,0.85)] transition-shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <div className="relative w-full h-full rounded-full overflow-hidden bg-[#120903] border border-yellow-200/80 sm:border-2">
              {!imgError ? (
                <img
                  src={wheelImg}
                  alt={config.title || 'জ্যাকপট স্পিন চাকা'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center scale-[1.16] animate-wheel-spin"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-amber-500 via-red-600 to-amber-700 animate-wheel-spin flex items-center justify-center">
                  <Crown className="w-10 h-10 sm:w-16 sm:h-16 text-yellow-200" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-yellow-200/15 to-white/20"
              />
            </div>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
              <div className="w-9 h-9 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-2 border-white/90 shadow-[0_0_14px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center group-hover:scale-110 transition-transform">
                <Crown className="w-3 h-3 sm:w-5 sm:h-5 text-slate-950 fill-slate-950/20" />
                <span className="text-[7px] sm:text-[9px] font-black text-slate-950 leading-none mt-0.5">
                  SPIN
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Right: Horizontal Jackpot Info */}
        <div className="relative z-10 flex-1 min-w-0 sm:h-full sm:py-5 flex flex-col justify-between gap-2 sm:gap-0">
          <div>
            <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[9px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                <Trophy className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[2.75]" />
                <span>{config.badgeLabel || 'জ্যাকপট'}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-xs font-bold border ${
                  hasMinDeposit
                    ? 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-400/70 dark:border-emerald-400/50 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-500/15 border-amber-400/70 dark:border-amber-400/50 text-amber-900 dark:text-amber-300'
                }`}
              >
                {hasMinDeposit ? (
                  <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                ) : (
                  <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                )}
                <span>সর্বনিম্ন ৳{reqDeposit} ডিপোজিট</span>
              </span>
            </div>

            <h2 className="text-[15px] sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-amber-100 tracking-tight leading-tight truncate">
              {config.title || 'জ্যাকপট মেগা হুইল স্পিন'}
            </h2>
            <p className="text-[10px] sm:text-xs md:text-sm text-slate-600 dark:text-amber-200/80 mt-0.5 line-clamp-2">
              {config.subtitle || `চাকা ঘুরিয়ে জিতে নিন মেগা পুরস্কার! (সর্বনিম্ন ৳${reqDeposit} ডিপোজিট থাকলে খেলা যাবে)`}
            </p>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 sm:py-1">
            {prizeList.map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                data-keep-dark="true"
                className={`px-2 sm:px-3 py-0.5 sm:py-1.5 rounded-md sm:rounded-lg bg-gradient-to-r ${
                  PRIZE_TONES[idx % PRIZE_TONES.length]
                } border text-[9px] sm:text-xs font-mono font-black whitespace-nowrap shrink-0 shadow-sm tabular-nums`}
              >
                {label}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5 sm:pt-1">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 dark:text-amber-200/75 tabular-nums">
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                বর্তমান ব্যালেন্স:{' '}
                <strong className="font-mono text-emerald-700 dark:text-emerald-300">
                  ৳{currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenJackpotSpin();
              }}
              className={
                isCooldownActive && hasMinDeposit
                  ? 'inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:px-5 sm:py-2.5 min-h-[38px] sm:min-h-[42px] bg-slate-100 hover:bg-slate-200 dark:bg-[#141824] dark:hover:bg-[#1c2233] text-amber-800 dark:text-amber-200 border border-amber-400/60 rounded-xl font-mono font-bold text-[11px] sm:text-sm tabular-nums transition-all cursor-pointer w-full sm:w-auto'
                  : 'auth-btn-sheen group inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-6 sm:py-2.5 min-h-[38px] sm:min-h-[42px] bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:via-yellow-200 hover:to-amber-300 text-slate-950 font-black text-[11px] sm:text-sm rounded-xl border border-yellow-200/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_6px_22px_rgba(245,158,11,0.4)] active:scale-[0.97] transition-all cursor-pointer w-full sm:w-auto whitespace-nowrap'
              }
            >
              {isCooldownActive && hasMinDeposit ? (
                <>
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                  <span className="truncate">পরবর্তী স্পিন: {countdownText}</span>
                </>
              ) : hasMinDeposit ? (
                <>
                  <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.75] transition-transform duration-300 group-hover:rotate-90 shrink-0" />
                  <span>জ্যাকপট স্পিন খেলুন</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5] shrink-0" />
                  <span>৳{reqDeposit} ডিপোজিট করে খেলুন</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
