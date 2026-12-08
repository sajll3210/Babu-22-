import React from 'react';
import { Trophy, Gift, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';
import type { TopTickerFeatureConfig } from '../types';
import { DEFAULT_TOP_TICKER_CONFIG } from '../data/featureDefaults';

interface TopVerticalPromoTickerProps {
  onOpenDeposit?: () => void;
  onAction?: (action: TopTickerFeatureConfig['clickAction']) => void;
  config?: TopTickerFeatureConfig;
}

const MarqueeTrack: React.FC<{ keyPrefix: string; config: TopTickerFeatureConfig }> = ({
  keyPrefix,
  config,
}) => (
  <div className="flex items-center shrink-0">
    {[0, 1].map((repeatIndex) => (
      <div
        key={`${keyPrefix}-${repeatIndex}`}
        className="flex items-center gap-6 sm:gap-9 pr-6 sm:pr-9 whitespace-nowrap"
      >
        {/* Subtle Brand Accent */}
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black tracking-wider uppercase opacity-75">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span className="text-slate-800 dark:text-white/90">{config.brandLabel}</span>
        </span>

        {/* Item 1: Daily Jackpot */}
        <span className="inline-flex items-center gap-1.5 sm:gap-2">
          <Trophy className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-[13px] sm:text-lg md:text-xl font-black tracking-tight text-slate-900 dark:text-amber-100">
            {config.jackpotText}{' '}
            <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 dark:from-yellow-300 dark:via-amber-300 dark:to-orange-300 bg-clip-text text-transparent">
              {config.jackpotAmountText}
            </span>
          </span>
        </span>

        <span
          aria-hidden="true"
          className="text-amber-500/70 dark:text-amber-400/60 font-black text-xs sm:text-sm select-none"
        >
          ✦
        </span>

        {/* Item 2: First Deposit Bonus */}
        <span className="inline-flex items-center gap-1.5 sm:gap-2">
          <Gift className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="text-[13px] sm:text-lg md:text-xl font-black tracking-tight text-slate-900 dark:text-rose-100">
            {config.bonusText}{' '}
            <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 dark:from-rose-300 dark:via-amber-300 dark:to-yellow-200 bg-clip-text text-transparent">
              {config.bonusHighlightText}
            </span>
          </span>
        </span>

        <span
          aria-hidden="true"
          className="text-amber-500/70 dark:text-amber-400/60 font-black text-xs sm:text-sm select-none"
        >
          ✦
        </span>
      </div>
    ))}
  </div>
);

export const TopVerticalPromoTicker: React.FC<TopVerticalPromoTickerProps> = ({
  onOpenDeposit,
  onAction,
  config = DEFAULT_TOP_TICKER_CONFIG,
}) => {
  if (!config.isActive) return null;

  return (
    <section
      aria-label="দৈনিক জ্যাকপট ও প্রথম ডিপোজিট বোনাস ঘোষণা"
      className="mt-2 sm:mt-3 mb-2"
    >
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          if (onAction) onAction(config.clickAction);
          else onOpenDeposit?.();
        }}
        className="hover-pause-promo relative w-full h-10 sm:h-12 rounded-xl border border-amber-400/80 dark:border-amber-400/60 bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-[#160f04] dark:via-[#0b0d14] dark:to-[#1a1105] shadow-sm dark:shadow-[0_8px_24px_rgba(245,158,11,0.14)] overflow-hidden flex items-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {/* Subtle repeating watermark design layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-around overflow-hidden opacity-[0.06] dark:opacity-[0.08] select-none"
        >
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className="text-xl sm:text-2xl font-black italic tracking-widest uppercase text-amber-800 dark:text-amber-300 -rotate-6 whitespace-nowrap"
            >
              {config.watermarkText}
            </span>
          ))}
        </div>

        {/* Left & Right subtle edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-10 z-10 bg-gradient-to-r from-amber-50 dark:from-[#160f04] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-10 z-10 bg-gradient-to-l from-rose-50 dark:from-[#1a1105] to-transparent"
        />

        {/* Continuous Horizontal Scrolling Track */}
        <div className="animate-horizontal-promo relative z-0 items-center">
          <MarqueeTrack keyPrefix="track-a" config={config} />
          <MarqueeTrack keyPrefix="track-b" config={config} />
        </div>
      </button>
    </section>
  );
};
