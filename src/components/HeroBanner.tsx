import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';
import type { HeroSlideConfig } from '../types';
import { DEFAULT_HERO_BG_IMAGE, DEFAULT_HERO_SLIDES } from '../data/featureDefaults';

interface HeroBannerProps {
  onOpenDeposit: () => void;
  onLaunchAviator: () => void;
  onOpenDailySpin: () => void;
  onOpenReferral?: () => void;
  onLaunchBabu22?: () => void;
  onLaunchUnder7?: () => void;
  onLaunchOlympus?: () => void;
  onLaunchBigBass?: () => void;
  onLaunchStarlight?: () => void;
  onLaunchHades?: () => void;
  onLaunchFortuneTiger?: () => void;
  onLaunchFortuneGems?: () => void;
  onLaunchPlinko?: () => void;
  onLaunchDice?: () => void;
  onLaunchRodeo?: () => void;
  onLaunchGunsmith?: () => void;
  onLaunchCowboyCrash?: () => void;
  onLaunchAnuket?: () => void;
  onLaunchChargeBuffalo?: () => void;
  onLaunchSuperAce?: () => void;
  slides?: HeroSlideConfig[];
  backgroundImage?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onOpenDeposit,
  onLaunchAviator,
  onOpenDailySpin,
  onOpenReferral,
  onLaunchBabu22,
  onLaunchUnder7,
  onLaunchOlympus,
  onLaunchBigBass,
  onLaunchStarlight,
  onLaunchHades,
  onLaunchFortuneTiger,
  onLaunchFortuneGems,
  onLaunchPlinko,
  onLaunchDice,
  onLaunchRodeo,
  onLaunchGunsmith,
  onLaunchCowboyCrash,
  onLaunchAnuket,
  onLaunchChargeBuffalo,
  onLaunchSuperAce,
  slides = DEFAULT_HERO_SLIDES,
  backgroundImage = DEFAULT_HERO_BG_IMAGE,
}) => {
  const activeSlides = useMemo(
    () => (slides || []).filter(s => s.isActive !== false),
    [slides]
  );

  const [currentSlide, setCurrentSlide] = useState<number>(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  if (activeSlides.length === 0) {
    return null;
  }

  const safeSlideIdx = currentSlide % activeSlides.length;
  const slide = activeSlides[safeSlideIdx];

  const handleCta = () => {
    if (slide.ctaAction === 'deposit') onOpenDeposit();
    else if (slide.ctaAction === 'referral') (onOpenReferral ? onOpenReferral() : onOpenDeposit());
    else if (slide.ctaAction === 'super_ace') (onLaunchSuperAce ? onLaunchSuperAce() : onOpenDeposit());
    else if (slide.ctaAction === 'aviator') onLaunchAviator();
    else if (slide.ctaAction === 'charge_buffalo') (onLaunchChargeBuffalo ? onLaunchChargeBuffalo() : onOpenDeposit());
    else if (slide.ctaAction === 'anuket') (onLaunchAnuket ? onLaunchAnuket() : onOpenDeposit());
    else if (slide.ctaAction === 'babu22') (onLaunchBabu22 ? onLaunchBabu22() : onOpenDeposit());
    else if (slide.ctaAction === 'under7') (onLaunchUnder7 ? onLaunchUnder7() : onOpenDeposit());
    else if (slide.ctaAction === 'cowboy_crash') (onLaunchCowboyCrash ? onLaunchCowboyCrash() : onOpenDeposit());
    else if (slide.ctaAction === 'gunsmith') (onLaunchGunsmith ? onLaunchGunsmith() : onOpenDeposit());
    else if (slide.ctaAction === 'rodeo') (onLaunchRodeo ? onLaunchRodeo() : onOpenDeposit());
    else if (slide.ctaAction === 'dice') (onLaunchDice ? onLaunchDice() : onOpenDeposit());
    else if (slide.ctaAction === 'plinko') (onLaunchPlinko ? onLaunchPlinko() : onOpenDeposit());
    else if (slide.ctaAction === 'fortune_gems_3') (onLaunchFortuneGems ? onLaunchFortuneGems() : onOpenDeposit());
    else if (slide.ctaAction === 'hades') (onLaunchHades ? onLaunchHades() : onOpenDeposit());
    else if (slide.ctaAction === 'fortune_tiger') (onLaunchFortuneTiger ? onLaunchFortuneTiger() : onOpenDeposit());
    else if (slide.ctaAction === 'olympus') (onLaunchOlympus ? onLaunchOlympus() : onOpenDeposit());
    else if (slide.ctaAction === 'big_bass') (onLaunchBigBass ? onLaunchBigBass() : onOpenDeposit());
    else if (slide.ctaAction === 'starlight') (onLaunchStarlight ? onLaunchStarlight() : onOpenDeposit());
    else onOpenDailySpin();
  };

  return (
    <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-300/80 dark:border-amber-400/50 shadow-xl shadow-amber-500/10 dark:shadow-[0_16px_44px_rgba(245,158,11,0.18)] bg-gradient-to-br from-amber-50 via-white to-rose-50 dark:from-[#07080d] dark:via-[#110c05] dark:to-[#08090f] my-3 sm:my-4 transition-colors">
      {/* Background Graphic Asset with measured scrim */}
      <div className="absolute inset-0 bg-amber-50 dark:bg-[#06070c] overflow-hidden">
        <img
          src={backgroundImage || DEFAULT_HERO_BG_IMAGE}
          alt="Babu22 Casino Banner"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20 dark:opacity-45 scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-amber-50/85 to-rose-50/50 dark:from-[#06070c] dark:via-[#0d0a06]/85 dark:to-amber-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-amber-50/90 via-transparent to-white/40 dark:from-[#06070c] dark:via-transparent dark:to-amber-500/10" />
      </div>

      {/* Slide Content */}
      <div
        key={slide.id || safeSlideIdx}
        className="animate-lobby-enter relative z-10 p-4 sm:p-8 lg:p-10 flex flex-col justify-between min-h-[205px] sm:min-h-[268px] max-w-2xl"
      >
        <div>
          {/* Subtle text kicker / category */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-amber-700 dark:text-amber-400 font-bold mb-1.5 sm:mb-2">
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
            <span>{slide.badge}</span>
            {slide.highlight && (
              <>
                <span aria-hidden="true" className="text-slate-400 dark:text-gray-500">·</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">{slide.highlight}</span>
              </>
            )}
          </div>

          <h1 className="font-['Outfit'] text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight [text-wrap:balance]">
            {slide.title}
          </h1>

          <p className="text-[11px] sm:text-sm text-slate-700 dark:text-gray-300 mt-1.5 sm:mt-2 max-w-lg leading-relaxed [text-wrap:balance]">
            {slide.subtitle}
          </p>
        </div>

        {/* Right side floating emblem if slide has custom logo */}
        {slide.customLogo && (
          <div className="hidden sm:flex absolute right-8 top-1/2 -translate-y-1/2 z-10 items-center justify-center pointer-events-none">
            <img
              src={slide.customLogo}
              alt="Promotion Emblem"
              referrerPolicy="no-referrer"
              className="w-28 h-28 lg:w-36 lg:h-36 rounded-2xl object-cover border-2 border-amber-400/90 shadow-2xl shadow-amber-500/40"
            />
          </div>
        )}

        {/* CTA and Dots Row */}
        <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={handleCta}
            className="auth-btn-sheen min-h-[44px] px-4 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/30 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{slide.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenDailySpin}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 bg-white/90 hover:bg-amber-50 dark:bg-slate-900/80 dark:hover:bg-slate-800 border border-amber-300 dark:border-slate-700 text-slate-800 dark:text-gray-200 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>দৈনিক স্পিন</span>
          </button>

          {/* Dots Indicator */}
          {activeSlides.length > 1 && (
            <div className="ml-auto flex items-center gap-1.5">
              {activeSlides.map((s, i) => (
                <button
                  key={s.id || i}
                  type="button"
                  onClick={() => setCurrentSlide(i)}
                  aria-label={`স্লাইড ${i + 1}`}
                  className="p-1.5 flex items-center justify-center cursor-pointer"
                  title={`স্লাইড ${i + 1}`}
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      safeSlideIdx === i ? 'w-6 bg-amber-500 dark:bg-amber-400' : 'w-2 bg-amber-300/60 dark:bg-gray-700 hover:bg-amber-400 dark:hover:bg-gray-500'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
