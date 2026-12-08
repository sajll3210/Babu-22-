import React, { useMemo, useState } from 'react';
import { Disc, Play, Sparkles } from 'lucide-react';
import type { RouletteShowcaseFeatureConfig } from '../types';
import { DEFAULT_ROULETTE_SHOWCASE_CONFIG } from '../data/featureDefaults';

interface RouletteShowcaseSectionProps {
  onSelectRouletteAction: (tableName?: string, tableImage?: string) => void;
  config?: RouletteShowcaseFeatureConfig;
}

const BASE_ROULETTE_OPTIONS = [
  'All Roulette',
  'Crazy Time & Wheel',
  'Live VIP & Speed',
  'Lightning & 50x',
  'CreedRoomz & Ezugi',
  'Global Tables',
];

export const RouletteShowcaseSection: React.FC<RouletteShowcaseSectionProps> = ({
  onSelectRouletteAction,
  config = DEFAULT_ROULETTE_SHOWCASE_CONFIG,
}) => {
  const [activeOption, setActiveOption] = useState<string>('All Roulette');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeItems = useMemo(
    () => (config.items || []).filter(c => c.isActive !== false),
    [config.items]
  );

  const rouletteOptions = useMemo(() => {
    const set = new Set<string>(BASE_ROULETTE_OPTIONS);
    for (const item of activeItems) {
      if (item.optionTag?.trim()) set.add(item.optionTag.trim());
    }
    return Array.from(set);
  }, [activeItems]);

  const effectiveOption = rouletteOptions.includes(activeOption)
    ? activeOption
    : 'All Roulette';

  const visibleCards = useMemo(() => {
    if (effectiveOption === 'All Roulette') return activeItems;
    return activeItems.filter(
      c => c.optionTag === effectiveOption || c.provider === effectiveOption
    );
  }, [activeItems, effectiveOption]);

  const markImageFailed = (id: string) => {
    setFailedImages(prev => ({ ...prev, [id]: true }));
  };

  if (activeItems.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Roulette Options Showcase"
      className="my-5 bg-gradient-to-br from-white via-rose-50/35 to-white dark:from-[#140e05] dark:via-[#0b0e16] dark:to-[#160e06] border border-rose-200/80 dark:border-amber-500/45 rounded-2xl p-3 sm:p-4 shadow-lg shadow-rose-500/5 dark:shadow-[0_12px_32px_rgba(245,158,11,0.12)] transition-colors"
    >
      {/* Section Header + Roulette Option Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-rose-200/60 dark:border-amber-500/25">
        <div>
          <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-amber-400 font-bold">
            <Disc className="w-4 h-4 shrink-0" />
            <span>{config.kickerLabel || 'রুলেট অপশন (Roulette Options)'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-600 dark:text-amber-200/70 font-semibold">
              {config.subtitleLabel || `${activeItems.length}টি লাইভ ডিলার রুলেট ও হুইল টেবিল`}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-amber-50 mt-0.5">
            {config.sectionTitle || 'লাইভ রুলেট কালেকশন (Live Roulette Tables)'}
          </h2>
        </div>

        {/* Interactive Roulette Option Tabs (smooth horizontal swipe on mobile) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
          {rouletteOptions.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => setActiveOption(opt)}
              className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                effectiveOption === opt
                  ? 'bg-gradient-to-r from-rose-500 to-pink-600 dark:from-amber-500 dark:via-yellow-400 dark:to-amber-500 text-white dark:text-slate-950 shadow-sm shadow-rose-500/25 dark:shadow-amber-500/35 border border-transparent dark:border-yellow-200/70'
                  : 'bg-rose-50/70 dark:bg-[#0d1018] text-slate-700 dark:text-amber-100/80 hover:bg-rose-100 dark:hover:bg-[#191307] border border-rose-200/70 dark:border-amber-500/25'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Roulette Table Pictures Grid: 3 per row on mobile, compact icons across desktop */}
      <div data-keep-dark="true" className="mt-3">
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 xl:grid-cols-10 gap-1.5 sm:gap-2.5">
          {visibleCards.map(card => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectRouletteAction(card.title, card.image)}
              aria-label={`${card.title} (${card.provider})`}
              className="group relative aspect-[3/4] w-full rounded-lg sm:rounded-xl overflow-hidden border border-gray-800 hover:border-amber-400 bg-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer text-left"
            >
              {!failedImages[card.id] ? (
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(card.id)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-1.5 bg-gradient-to-br from-slate-900 to-slate-950 text-center">
                  <Sparkles className="w-4 h-4 text-rose-400 mb-1" />
                  <span className="text-[10px] font-bold text-white leading-tight line-clamp-2">
                    {card.title}
                  </span>
                  <span className="text-[9px] text-gray-400 mt-0.5">{card.provider}</span>
                </div>
              )}

              {/* Hover Play Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-1.5 text-center">
                <span className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/40 mb-1 transform scale-90 group-hover:scale-100 transition-transform">
                  <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                </span>
                <span className="text-[10px] font-extrabold text-white leading-tight line-clamp-2 drop-shadow">
                  {card.title}
                </span>
                <span className="text-[9px] text-amber-300 font-semibold mt-0.5">
                  খেলুন
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
