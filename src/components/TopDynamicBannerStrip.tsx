import React from 'react';
import { Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';
import type { DynamicBannerCardConfig, DynamicStripFeatureConfig } from '../types';
import { DEFAULT_DYNAMIC_STRIP_CONFIG } from '../data/featureDefaults';

interface TopDynamicBannerStripProps {
  onOpenDeposit?: () => void;
  onCardAction?: (action: DynamicBannerCardConfig['action']) => void;
  config?: DynamicStripFeatureConfig;
}

interface CoinParticle {
  posClass: string;
  motionClass: string;
  delayClass: string;
  sizeClass: string;
  symbol: string;
}

const COIN_PARTICLES: CoinParticle[] = [
  { posClass: 'left-[5%]', motionClass: 'coin-drop-left', delayClass: 'coin-delay-0', sizeClass: 'w-4 h-4 text-[9px]', symbol: '৳' },
  { posClass: 'left-[13%]', motionClass: 'coin-drop-burst', delayClass: 'coin-delay-2', sizeClass: 'w-5 h-5 text-[10px]', symbol: '★' },
  { posClass: 'left-[21%]', motionClass: 'coin-drop-right', delayClass: 'coin-delay-4', sizeClass: 'w-4 h-4 text-[9px]', symbol: '৳' },
  { posClass: 'left-[29%]', motionClass: 'coin-drop-fountain', delayClass: 'coin-delay-1', sizeClass: 'w-5 h-5 text-[10px]', symbol: '7' },
  { posClass: 'left-[37%]', motionClass: 'coin-drop-left', delayClass: 'coin-delay-5', sizeClass: 'w-6 h-6 text-[11px]', symbol: '৳' },
  { posClass: 'left-[45%]', motionClass: 'coin-drop-burst', delayClass: 'coin-delay-3', sizeClass: 'w-5 h-5 text-[10px]', symbol: '★' },
  { posClass: 'left-[53%]', motionClass: 'coin-drop-right', delayClass: 'coin-delay-6', sizeClass: 'w-5 h-5 text-[10px]', symbol: '৳' },
  { posClass: 'left-[61%]', motionClass: 'coin-drop-fountain', delayClass: 'coin-delay-0', sizeClass: 'w-4 h-4 text-[9px]', symbol: '7' },
  { posClass: 'left-[69%]', motionClass: 'coin-drop-left', delayClass: 'coin-delay-7', sizeClass: 'w-6 h-6 text-[11px]', symbol: '৳' },
  { posClass: 'left-[77%]', motionClass: 'coin-drop-burst', delayClass: 'coin-delay-4', sizeClass: 'w-4 h-4 text-[9px]', symbol: '★' },
  { posClass: 'left-[84%]', motionClass: 'coin-drop-right', delayClass: 'coin-delay-8', sizeClass: 'w-5 h-5 text-[10px]', symbol: '৳' },
  { posClass: 'left-[90%]', motionClass: 'coin-drop-fountain', delayClass: 'coin-delay-2', sizeClass: 'w-4 h-4 text-[9px]', symbol: '★' },
  { posClass: 'left-[94%]', motionClass: 'coin-drop-left', delayClass: 'coin-delay-9', sizeClass: 'w-4 h-4 text-[9px]', symbol: '৳' },
];

const DynamicTrackHalf: React.FC<{
  trackKey: string;
  cards: DynamicBannerCardConfig[];
  onCardClick: (action: DynamicBannerCardConfig['action']) => void;
}> = ({ trackKey, cards, onCardClick }) => (
  <div className="flex items-center gap-3 sm:gap-4 pr-3 sm:pr-4 shrink-0">
    {cards.map((item) => (
      <button
        key={`${trackKey}-${item.id}`}
        type="button"
        data-keep-dark="true"
        onClick={() => {
          sound.playClick();
          onCardClick(item.action);
        }}
        aria-label={item.alt || item.accentLabel}
        className="dynamic-card-shine animate-gold-pulse-aura group relative h-[140px] sm:h-[174px] w-[242px] sm:w-[324px] md:w-[360px] rounded-2xl overflow-hidden border-2 border-amber-400/85 dark:border-amber-400/70 bg-[#0b0704] shrink-0 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <img
          src={item.image}
          alt={item.alt || item.accentLabel}
          loading="eager"
          className="w-full h-full object-cover object-center animate-ken-burns-dynamic brightness-105 contrast-105 group-hover:brightness-115 transition-all duration-300"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-radial-rays opacity-25 mix-blend-screen"
          style={{
            background:
              'conic-gradient(from 0deg at 50% 50%, rgba(251,191,36,0.45) 0deg, transparent 22deg, rgba(254,240,138,0.35) 45deg, transparent 70deg, rgba(245,158,11,0.45) 110deg, transparent 140deg, rgba(251,191,36,0.4) 190deg, transparent 230deg, rgba(254,240,138,0.4) 280deg, transparent 320deg, rgba(251,191,36,0.45) 360deg)',
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-yellow-200/20 mix-blend-screen"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          {COIN_PARTICLES.map((coin, cIdx) => (
            <span
              key={cIdx}
              className={`absolute top-0 ${coin.posClass} ${coin.motionClass} ${coin.delayClass} ${coin.sizeClass} rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-orange-500 border border-yellow-100 shadow-[0_0_10px_rgba(251,191,36,0.95)] flex items-center justify-center font-black text-amber-950 select-none`}
            >
              <span className="w-[74%] h-[74%] rounded-full border border-amber-700/45 flex items-center justify-center leading-none">
                {coin.symbol}
              </span>
            </span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
        />
        <span className="pointer-events-none absolute top-2 right-2 z-20 inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/60 backdrop-blur-xs border border-amber-300/75 text-amber-300 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.55)]">
          <Sparkles className="w-3.5 h-3.5" />
        </span>
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-20 flex items-end justify-between gap-2 text-left">
          <div className="min-w-0">
            <span className="inline-block px-2 py-0.5 rounded-md bg-black/70 border border-amber-300/50 text-[10px] sm:text-xs font-black tracking-wider text-amber-200 uppercase">
              {item.accentLabel}
            </span>
          </div>
        </div>
      </button>
    ))}
  </div>
);

export const TopDynamicBannerStrip: React.FC<TopDynamicBannerStripProps> = ({
  onOpenDeposit,
  onCardAction,
  config = DEFAULT_DYNAMIC_STRIP_CONFIG,
}) => {
  const activeCards = (config.cards || []).filter(c => c.isActive !== false);
  if (!config.isActive || activeCards.length === 0) return null;

  const handleCard = (action: DynamicBannerCardConfig['action']) => {
    if (onCardAction) onCardAction(action);
    else onOpenDeposit?.();
  };

  return (
    <section
      aria-label="ডায়নামিক জ্যাকপট, মেগা উইন ও অফার ব্যানার"
      className="my-2 sm:my-2.5"
    >
      <div className="hover-pause-promo relative w-full h-40 sm:h-48 rounded-2xl border border-amber-300/85 dark:border-amber-400/60 bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-[#140e04] dark:via-[#0b0d14] dark:to-[#181005] shadow-md shadow-amber-500/15 dark:shadow-[0_12px_32px_rgba(245,158,11,0.16)] overflow-hidden flex items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-4 sm:w-10 z-20 bg-gradient-to-r from-amber-50 dark:from-[#140e04] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-10 z-20 bg-gradient-to-l from-rose-50 dark:from-[#181005] to-transparent"
        />

        <div className="animate-horizontal-dynamic-banners items-center">
          <DynamicTrackHalf trackKey="half-a" cards={activeCards} onCardClick={handleCard} />
          <DynamicTrackHalf trackKey="half-b" cards={activeCards} onCardClick={handleCard} />
        </div>
      </div>
    </section>
  );
};
