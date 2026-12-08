import React, { useMemo, useState } from 'react';
import { Coins, Play, Sparkles, ArrowRight } from 'lucide-react';
import type { SlotShowcaseFeatureConfig } from '../types';
import { DEFAULT_SLOT_SHOWCASE_CONFIG } from '../data/featureDefaults';

export interface SlotLaunchInfo {
  id: string;
  title: string;
  provider: string;
  image: string;
  optionTag: string;
}

interface SlotShowcaseSectionProps {
  onSelectSlotAction: (slot: SlotLaunchInfo) => void;
  config?: SlotShowcaseFeatureConfig;
}

const BASE_SLOT_OPTIONS = [
  'All Slots',
  'Spinomenal',
  'NetGame',
  '777 Classic',
  'Megaways & Lions',
  'Hold & Win',
  'Crazy & Arcade',
  'Adventure Slots',
];

export const SlotShowcaseSection: React.FC<SlotShowcaseSectionProps> = ({
  onSelectSlotAction,
  config = DEFAULT_SLOT_SHOWCASE_CONFIG,
}) => {
  const [activeOption, setActiveOption] = useState<string>('All Slots');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeItems = useMemo(
    () => (config.items || []).filter(c => c.isActive !== false),
    [config.items]
  );

  const activeBoards = useMemo(
    () => (config.boards || []).filter(b => b.isActive !== false),
    [config.boards]
  );

  const slotOptions = useMemo(() => {
    const set = new Set<string>(BASE_SLOT_OPTIONS);
    for (const item of activeItems) {
      if (item.optionTag?.trim()) set.add(item.optionTag.trim());
    }
    for (const board of activeBoards) {
      if (board.optionTag?.trim()) set.add(board.optionTag.trim());
    }
    return Array.from(set);
  }, [activeItems, activeBoards]);

  const effectiveOption = slotOptions.includes(activeOption) ? activeOption : 'All Slots';

  const visiblePictureCards = useMemo(() => {
    if (effectiveOption === 'All Slots') return activeItems;
    return activeItems.filter(
      c => c.provider === effectiveOption || c.optionTag === effectiveOption
    );
  }, [activeItems, effectiveOption]);

  const visibleBoards = useMemo(() => {
    if (
      effectiveOption === 'All Slots' ||
      effectiveOption === 'NetGame' ||
      effectiveOption === 'Spinomenal'
    ) {
      return activeBoards;
    }
    return activeBoards.filter(b => b.optionTag === effectiveOption);
  }, [activeBoards, effectiveOption]);

  const markImageFailed = (id: string) => {
    setFailedImages(prev => ({ ...prev, [id]: true }));
  };

  if (activeItems.length === 0 && activeBoards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Featured Slots Showcase"
      className="my-5 bg-gradient-to-br from-white via-amber-50/35 to-white dark:from-[#130e05] dark:via-[#0b0e16] dark:to-[#150e06] border border-amber-200/80 dark:border-amber-500/45 rounded-2xl p-3 sm:p-4 shadow-lg shadow-amber-500/5 dark:shadow-[0_12px_32px_rgba(245,158,11,0.12)] transition-colors"
    >
      {/* Section Header + Slot Option Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-amber-200/60 dark:border-amber-500/25">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 font-bold">
            <Coins className="w-4 h-4 shrink-0" />
            <span>{config.kickerLabel || 'স্লট অপশন (Slot Options)'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-600 dark:text-amber-200/70 font-semibold">
              {activeItems.length}টি প্রিমিয়াম স্লট গেম
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-amber-50 mt-0.5">
            {config.sectionTitle || 'প্রিমিয়াম স্লট কালেকশন (Premium Slots)'}
          </h2>
        </div>

        {/* Interactive Slot Option Tabs (smooth horizontal swipe on mobile) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
          {slotOptions.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => setActiveOption(opt)}
              className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                effectiveOption === opt
                  ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 shadow-sm shadow-amber-500/35 border border-yellow-200/70'
                  : 'bg-amber-50/70 dark:bg-[#0d1018] text-slate-700 dark:text-amber-100/80 hover:bg-amber-100 dark:hover:bg-[#191307] border border-amber-200/70 dark:border-amber-500/25'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Slot Thumbnail Pictures: 3 per row on mobile, compact icons across desktop */}
      <div data-keep-dark="true" className="mt-3">
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 xl:grid-cols-10 gap-1.5 sm:gap-2.5">
          {visiblePictureCards.map(card => (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                onSelectSlotAction({
                  id: card.id,
                  title: card.title,
                  provider: card.provider,
                  image: card.image,
                  optionTag: card.optionTag,
                })
              }
              aria-label={`${card.title} (${card.provider})`}
              className="group relative aspect-[3/4] w-full rounded-lg sm:rounded-xl overflow-hidden border border-gray-800 hover:border-amber-400 bg-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer text-left"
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
                  <Sparkles className="w-4 h-4 text-amber-400 mb-1" />
                  <span className="text-[10px] font-bold text-white leading-tight line-clamp-2">
                    {card.title}
                  </span>
                  <span className="text-[9px] text-gray-400 mt-0.5">{card.provider}</span>
                </div>
              )}

              {/* Hover Play Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-1.5 text-center">
                <span className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/40 mb-1 transform scale-90 group-hover:scale-100 transition-transform">
                  <Play className="w-3.5 h-3.5 fill-slate-950 ml-0.5" />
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

      {/* Slot Gallery Boards Below Individual Cards */}
      {visibleBoards.length > 0 && (
        <div className="mt-5 pt-4 border-t border-gray-800/70 space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              const matched =
                activeItems.find(c => c.optionTag === visibleBoards[0].optionTag) ||
                activeItems[0];
              onSelectSlotAction({
                id: visibleBoards[0].id,
                title: visibleBoards[0].titleEn,
                provider: matched?.provider || 'Spinomenal',
                image: visibleBoards[0].image,
                optionTag: visibleBoards[0].optionTag,
              });
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const matched =
                  activeItems.find(c => c.optionTag === visibleBoards[0].optionTag) ||
                  activeItems[0];
                onSelectSlotAction({
                  id: visibleBoards[0].id,
                  title: visibleBoards[0].titleEn,
                  provider: matched?.provider || 'Spinomenal',
                  image: visibleBoards[0].image,
                  optionTag: visibleBoards[0].optionTag,
                });
              }
            }}
            data-keep-dark="true"
            className="group relative rounded-xl overflow-hidden border border-gray-800 hover:border-amber-500/70 transition-all cursor-pointer bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <img
              src={visibleBoards[0].image}
              alt={visibleBoards[0].titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[360px] object-cover object-top transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <div className="bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:absolute sm:inset-x-0 sm:bottom-0">
              <div className="space-y-1">
                <div className="text-xs text-amber-300 font-semibold">
                  {visibleBoards[0].optionTag} · {visibleBoards[0].gamesCount}
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  {visibleBoards[0].titleBn} ({visibleBoards[0].titleEn})
                </h3>
                <p className="text-xs text-gray-300 line-clamp-1">
                  {visibleBoards[0].subtitle}
                </p>
              </div>
              <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 group-hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 shadow-lg transition-colors">
                <Play className="w-4 h-4 fill-slate-950" />
                <span>স্লট খেলুন (Play Slot)</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {visibleBoards.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleBoards.slice(1).map(board => (
                <div
                  key={board.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    const matched =
                      activeItems.find(c => c.optionTag === board.optionTag) ||
                      activeItems[0];
                    onSelectSlotAction({
                      id: board.id,
                      title: board.titleEn,
                      provider: matched?.provider || 'Spinomenal',
                      image: board.image,
                      optionTag: board.optionTag,
                    });
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      const matched =
                        activeItems.find(c => c.optionTag === board.optionTag) ||
                        activeItems[0];
                      onSelectSlotAction({
                        id: board.id,
                        title: board.titleEn,
                        provider: matched?.provider || 'Spinomenal',
                        image: board.image,
                        optionTag: board.optionTag,
                      });
                    }
                  }}
                  className="group relative rounded-xl overflow-hidden border border-amber-200 dark:border-amber-500/35 hover:border-amber-500 dark:hover:border-amber-400 bg-white dark:bg-[#0b0d14] transition-all cursor-pointer flex flex-col shadow-sm hover:shadow-md dark:hover:shadow-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <div data-keep-dark="true" className="relative w-full overflow-hidden bg-slate-900">
                    <img
                      src={board.image}
                      alt={board.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-48 sm:h-56 object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-80 group-hover:opacity-90 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shadow-xl">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>খেলতে ক্লিক করুন (Play Now)</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-[#0e1018]">
                    <div className="min-w-0">
                      <div className="text-[11px] text-amber-700 dark:text-amber-400 font-bold">
                        {board.optionTag} · {board.gamesCount}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {board.titleBn}
                      </h3>
                      <p className="text-[11px] text-slate-600 dark:text-gray-400 truncate mt-0.5">
                        {board.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-100 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 text-amber-800 group-hover:text-slate-950 dark:text-amber-400 dark:group-hover:text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 transition-colors border border-amber-300 dark:border-amber-500/30">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>খেলুন</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
