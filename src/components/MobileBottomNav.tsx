import React, { useState } from 'react';
import { Home, Gamepad2, Crown, PlusCircle, User } from 'lucide-react';
import { JACKPOT_WHEEL_IMAGE } from './JackpotSpinTopSection';
import type { HeaderFooterFeatureConfig } from '../types';
import { DEFAULT_HEADER_FOOTER_CONFIG } from '../data/featureDefaults';

interface MobileBottomNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenDeposit: () => void;
  onOpenProfile: () => void;
  onOpenJackpotSpin: () => void;
  config?: HeaderFooterFeatureConfig;
  wheelImage?: string;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenDeposit,
  onOpenProfile,
  onOpenJackpotSpin,
  config = DEFAULT_HEADER_FOOTER_CONFIG,
  wheelImage,
}) => {
  const [wheelImgError, setWheelImgError] = useState(false);

  if (!config.mobileNavActive) return null;

  const imgSrc = wheelImage || JACKPOT_WHEEL_IMAGE;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#07090f]/95 backdrop-blur-md border-t border-amber-200/80 dark:border-amber-500/35 px-1.5 py-1 flex items-center justify-around h-14 safe-bottom shadow-[0_-4px_20px_rgba(245,158,11,0.08)] dark:shadow-[0_-6px_24px_rgba(245,158,11,0.14)] transition-colors">
      <button
        type="button"
        onClick={() => onSelectTab('all')}
        className={`flex flex-col items-center justify-center min-w-[52px] min-h-[44px] transition-colors cursor-pointer ${
          activeTab === 'all'
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-gray-200'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-semibold mt-0.5 leading-none">
          {config.mobileNavHomeLabel || 'হোম'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('slots')}
        className={`flex flex-col items-center justify-center min-w-[52px] min-h-[44px] transition-colors cursor-pointer ${
          activeTab === 'slots'
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-gray-200'
        }`}
      >
        <Gamepad2 className="w-5 h-5" />
        <span className="text-[10px] font-semibold mt-0.5 leading-none">
          {config.mobileNavSlotsLabel || 'স্লটস'}
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenJackpotSpin}
        aria-label={config.mobileNavSpinLabel || 'জ্যাকপট স্পিন'}
        title={config.mobileNavSpinLabel || 'জ্যাকপট মেগা হুইল স্পিন'}
        className="relative flex flex-col items-center justify-center -translate-y-2 min-w-[64px] min-h-[44px] cursor-pointer group"
      >
        <span
          aria-hidden="true"
          className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-amber-300 drop-shadow"
        />
        <div
          data-keep-dark="true"
          className="relative w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500 shadow-[0_0_16px_rgba(245,158,11,0.65)] border border-yellow-200/80 active:scale-95 transition-transform overflow-hidden"
        >
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#120903]">
            {!wheelImgError ? (
              <img
                src={imgSrc}
                alt="জ্যাকপট মেগা হুইল"
                referrerPolicy="no-referrer"
                onError={() => setWheelImgError(true)}
                className="w-full h-full object-cover object-center scale-[1.18] animate-wheel-spin"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-amber-600 via-red-600 to-amber-500 flex items-center justify-center animate-wheel-spin">
                <Crown className="w-5 h-5 text-yellow-200" />
              </div>
            )}
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border border-white/80 shadow flex items-center justify-center">
              <Crown className="w-2 h-2 text-slate-950" />
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black text-amber-600 dark:text-amber-300 mt-0.5 leading-none whitespace-nowrap">
          {config.mobileNavSpinLabel || 'জ্যাকপট স্পিন'}
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenDeposit}
        className="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 transition-colors cursor-pointer"
      >
        <PlusCircle className="w-5 h-5" />
        <span className="text-[10px] font-semibold mt-0.5 leading-none">
          {config.mobileNavDepositLabel || 'ডিপোজিট'}
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenProfile}
        className="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-gray-200 transition-colors cursor-pointer"
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-semibold mt-0.5 leading-none">
          {config.mobileNavProfileLabel || 'প্রোফাইল'}
        </span>
      </button>
    </nav>
  );
};
