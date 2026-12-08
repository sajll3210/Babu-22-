import React, { useState } from 'react';
import { Sparkles, ArrowRight, RotateCw, Clock } from 'lucide-react';
import { sound } from '../utils/audio';
import { formatDailySpinCountdown } from './DailySpinModal';
import type { DailySpinFeatureConfig } from '../types';
import { DEFAULT_DAILY_SPIN_CONFIG } from '../data/featureDefaults';

export const DAILY_SPIN_WHEEL_IMAGE = DEFAULT_DAILY_SPIN_CONFIG.image;

interface DailySpinTopSectionProps {
  onOpenDailySpin: () => void;
  remainingMs?: number;
  config?: DailySpinFeatureConfig;
}

export const DailySpinTopSection: React.FC<DailySpinTopSectionProps> = ({
  onOpenDailySpin,
  remainingMs = 0,
  config = DEFAULT_DAILY_SPIN_CONFIG,
}) => {
  const [imgError, setImgError] = useState(false);
  const isCooldownActive = remainingMs > 0;
  const countdownText = formatDailySpinCountdown(remainingMs);
  const wheelImage = config.image || DAILY_SPIN_WHEEL_IMAGE;
  const hours = config.cooldownHours || 24;

  return (
    <section
      aria-label={config.title}
      className="mt-2 sm:mt-3 mb-2"
    >
      <div className="relative rounded-2xl border border-amber-300 dark:border-amber-400/60 bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-[#150f05] dark:via-[#0c0e16] dark:to-[#1a1105] px-2.5 py-2 sm:px-5 sm:py-3 shadow-sm dark:shadow-[0_10px_28px_rgba(245,158,11,0.14)] flex items-center justify-between gap-2 sm:gap-3 transition-colors">
        {/* Left: Spin Wheel Emblem + Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenDailySpin();
            }}
            aria-label="দৈনিক স্পিন খুলুন"
            className="relative w-10 h-10 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-amber-400/70 bg-white shrink-0 shadow-md shadow-amber-500/20 hover:scale-105 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {!imgError ? (
              <img
                src={wheelImage}
                alt={config.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center">
                <RotateCw className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <h2 className="text-xs sm:text-base font-black text-slate-900 dark:text-white truncate">
                {config.title}
              </h2>
            </div>
            <p className="text-[10px] sm:text-xs text-amber-800 dark:text-amber-200/85 truncate tabular-nums mt-0.5">
              {isCooldownActive
                ? `প্রতি ${hours} ঘন্টায় ১ বার · ${countdownText}`
                : config.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Spin CTA or Live Countdown Button */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenDailySpin();
          }}
          className={
            isCooldownActive
              ? 'group inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-slate-100 hover:bg-slate-200 dark:bg-gradient-to-b dark:from-[#1a2338] dark:to-[#0d1322] dark:hover:from-[#232f4b] dark:hover:to-[#131b30] text-amber-800 dark:text-amber-200 border border-amber-400/60 dark:border-amber-400/45 rounded-xl font-mono font-bold text-[11px] sm:text-sm tabular-nums active:scale-[0.97] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
              : 'auth-btn-sheen group inline-flex items-center gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:via-yellow-200 hover:to-amber-300 text-slate-950 font-black text-[11px] sm:text-sm rounded-xl border border-yellow-200/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_6px_18px_rgba(245,158,11,0.35)] active:scale-[0.97] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200'
          }
        >
          {isCooldownActive ? (
            <>
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{countdownText}</span>
            </>
          ) : (
            <>
              <RotateCw className="w-3.5 h-3.5 stroke-[2.75] transition-transform duration-300 group-hover:rotate-90" />
              <span>দৈনিক স্পিন</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};

