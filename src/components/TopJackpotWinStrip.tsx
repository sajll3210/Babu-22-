import React, { useMemo } from 'react';
import { Trophy, Crown } from 'lucide-react';
import { sound } from '../utils/audio';
import type { TopWinStripFeatureConfig, TopWinStripItemConfig } from '../types';
import { DEFAULT_TOP_WIN_STRIP_CONFIG } from '../data/featureDefaults';

interface TopJackpotWinStripProps {
  onWinnerClick?: () => void;
  config?: TopWinStripFeatureConfig;
}

const WinnerChip: React.FC<{
  winner: TopWinStripItemConfig;
  onClick?: () => void;
}> = ({ winner, onClick }) => (
  <button
    type="button"
    onClick={() => {
      sound.playClick();
      onClick?.();
    }}
    className="group inline-flex items-center gap-1.5 sm:gap-2 h-8 sm:h-9 pl-1 pr-2 sm:pr-2.5 rounded-lg bg-amber-50/95 hover:bg-amber-100 dark:bg-[#11131d] dark:hover:bg-[#1b1407] border border-amber-300/80 dark:border-amber-500/40 hover:border-amber-500 dark:hover:border-amber-300 shadow-2xs dark:shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
  >
    <div
      data-keep-dark="true"
      className="relative w-7 h-6 sm:w-8 sm:h-7 rounded-md overflow-hidden border border-amber-400/75 bg-slate-950 shrink-0"
    >
      <img
        src={winner.image}
        alt={winner.gameLabel}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-300"
      />
    </div>

    <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
      <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-extrabold text-slate-900 dark:text-amber-50">
        <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
        <span>{winner.name}</span>
      </span>

      <span aria-hidden="true" className="text-amber-500/60 text-[10px]">
        ·
      </span>

      <span className="text-[10px] sm:text-xs font-mono font-black text-emerald-700 dark:text-amber-300 tabular-nums">
        {winner.amountText}
      </span>

      <span className="hidden sm:inline text-[10px] font-semibold text-amber-700 dark:text-amber-200/70">
        {winner.gameLabel}
      </span>
    </div>
  </button>
);

const WinnerRowTrack: React.FC<{
  winners: TopWinStripItemConfig[];
  keyPrefix: string;
  animationClass: string;
  onClick?: () => void;
}> = ({ winners, keyPrefix, animationClass, onClick }) => (
  <div className={`${animationClass} items-center`}>
    {[0, 1].map((halfIdx) => (
      <div
        key={`${keyPrefix}-half-${halfIdx}`}
        className="flex items-center gap-2 sm:gap-2.5 pr-2 sm:pr-2.5 shrink-0"
      >
        {[0, 1].map((dupIdx) =>
          winners.map((winner) => (
            <WinnerChip
              key={`${keyPrefix}-${halfIdx}-${dupIdx}-${winner.id}`}
              winner={winner}
              onClick={onClick}
            />
          ))
        )}
      </div>
    ))}
  </div>
);

export const TopJackpotWinStrip: React.FC<TopJackpotWinStripProps> = ({
  onWinnerClick,
  config = DEFAULT_TOP_WIN_STRIP_CONFIG,
}) => {
  const activeWinners = useMemo(
    () => (config.winners || []).filter(w => w.isActive !== false),
    [config.winners]
  );

  const firstRow = useMemo(() => activeWinners.slice(0, 6), [activeWinners]);
  const secondRow = useMemo(() => {
    const rev = [...activeWinners].reverse();
    return rev.slice(0, 6);
  }, [activeWinners]);

  if (!config.isActive || activeWinners.length === 0) return null;

  return (
    <section aria-label="লাইভ জ্যাকপট উইন লিস্ট" className="my-2">
      <div className="hover-pause-promo relative w-full h-24 rounded-2xl border border-amber-300/85 dark:border-amber-400/60 bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-[#140e04] dark:via-[#0b0d14] dark:to-[#181005] shadow-sm dark:shadow-[0_10px_28px_rgba(245,158,11,0.16)] overflow-hidden py-1.5 flex flex-col justify-between">
        <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 z-20 hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/95 dark:bg-gradient-to-b dark:from-amber-400 dark:to-amber-500 text-slate-950 border border-yellow-200/80 shadow-md shadow-amber-500/30">
          <Trophy className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
          <span className="text-[10px] font-black leading-tight whitespace-nowrap">
            {config.badgeLabel || 'জ্যাকপট উইন'}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-28 z-10 bg-gradient-to-r from-amber-50 dark:from-[#140e04] via-amber-50/70 dark:via-[#140e04]/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-12 z-10 bg-gradient-to-l from-rose-50 dark:from-[#181005] to-transparent"
        />

        <div className="w-full overflow-hidden">
          <WinnerRowTrack
            winners={firstRow}
            keyPrefix="jackpot-row-1"
            animationClass="animate-jackpot-row-1"
            onClick={onWinnerClick}
          />
        </div>

        <div className="w-full overflow-hidden">
          <WinnerRowTrack
            winners={secondRow}
            keyPrefix="jackpot-row-2"
            animationClass="animate-jackpot-row-2"
            onClick={onWinnerClick}
          />
        </div>
      </div>
    </section>
  );
};
