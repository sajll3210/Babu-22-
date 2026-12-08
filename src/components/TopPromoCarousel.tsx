import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PromoSlideConfig } from '../types';
import { DEFAULT_PROMO_SLIDES } from '../data/featureDefaults';

interface TopPromoCarouselProps {
  onOpenDeposit: () => void;
  onLaunchAviator: () => void;
  onOpenDailySpin?: () => void;
  onOpenReferral?: () => void;
  slides?: PromoSlideConfig[];
}

export const TopPromoCarousel: React.FC<TopPromoCarouselProps> = ({
  onOpenDeposit,
  onLaunchAviator,
  onOpenDailySpin,
  onOpenReferral,
  slides = DEFAULT_PROMO_SLIDES,
}) => {
  const activeSlides = useMemo(
    () => (slides || []).filter(s => s.isActive !== false),
    [slides]
  );

  const slidePairs = useMemo(() => {
    const pairs: PromoSlideConfig[][] = [];
    for (let i = 0; i < activeSlides.length; i += 2) {
      pairs.push(activeSlides.slice(i, i + 2));
    }
    return pairs;
  }, [activeSlides]);

  const [activePage, setActivePage] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const safePage = slidePairs.length > 0 ? activePage % slidePairs.length : 0;

  const goToNext = useCallback(() => {
    if (slidePairs.length <= 1) return;
    setActivePage(prev => (prev + 1) % slidePairs.length);
  }, [slidePairs.length]);

  const goToPrev = useCallback(() => {
    if (slidePairs.length <= 1) return;
    setActivePage(prev => (prev - 1 + slidePairs.length) % slidePairs.length);
  }, [slidePairs.length]);

  useEffect(() => {
    if (isPaused || slidePairs.length <= 1) return;
    const interval = setInterval(goToNext, 3500);
    return () => clearInterval(interval);
  }, [isPaused, goToNext, slidePairs.length]);

  const handleSlideClick = (slide: PromoSlideConfig) => {
    if (slide.action === 'deposit') {
      onOpenDeposit();
    } else if (slide.action === 'spin') {
      if (onOpenDailySpin) onOpenDailySpin();
      else onOpenDeposit();
    } else if (slide.action === 'referral') {
      if (onOpenReferral) onOpenReferral();
      else onOpenDeposit();
    } else {
      onLaunchAviator();
    }
  };

  if (slidePairs.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="প্রমোশনাল ও স্টোরি ব্যানার (প্রতিবার ২টি)"
      className="relative mt-4 mb-3 overflow-hidden select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Continuous Auto-Sliding Track — 2 Banners / Stories Per View */}
      <div
        className="flex transition-transform duration-700 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${safePage * 100}%)` }}
      >
        {slidePairs.map((pair, pageIdx) => (
          <div
            key={pageIdx}
            data-keep-dark="true"
            className="w-full shrink-0 grid grid-cols-2 gap-2 sm:gap-3.5"
          >
            {pair.map(slide => (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSlideClick(slide)}
                aria-label={slide.title}
                className="group/card relative w-full aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden border border-amber-300/80 dark:border-amber-500/45 hover:border-amber-500 dark:hover:border-amber-300 bg-amber-50 dark:bg-[#0d0a06] shadow-md shadow-amber-500/10 dark:shadow-xl dark:shadow-amber-500/15 cursor-pointer transition-all duration-300 hover:shadow-amber-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                {/* Ambient blurred backdrop so zero artwork is cropped across both landscape and portrait banners */}
                <img
                  src={slide.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-45 pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-amber-950/25 via-transparent to-amber-950/10 dark:from-[#140306]/60 dark:via-transparent dark:to-[#140306]/30 pointer-events-none" />

                {/* Crisp full promotional/story image */}
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="relative z-10 w-full h-full object-contain mx-auto transition-transform duration-500 group-hover/card:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Previous / Next Controls */}
      {slidePairs.length > 1 && (
        <>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              goToPrev();
            }}
            aria-label="আগের ব্যানার জোড়া"
            className="absolute left-1.5 sm:left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/15 flex items-center justify-center backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              goToNext();
            }}
            aria-label="পরের ব্যানার জোড়া"
            className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/15 flex items-center justify-center backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Bottom Indicator Dots */}
          <div className="mt-2.5 flex items-center justify-center gap-2">
            {slidePairs.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePage(idx)}
                aria-label={`ব্যানার সেট ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  safePage === idx
                    ? 'w-7 bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                    : 'w-2 bg-amber-300/70 dark:bg-gray-600 hover:bg-amber-400 dark:hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};
