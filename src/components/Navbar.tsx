import React from 'react';
import { Wallet, Plus, User, Gift, Crown, LogIn, UserPlus, Sun, Moon } from 'lucide-react';
import { sound } from '../utils/audio';
import { AppCategoryItem, HeaderFooterFeatureConfig, UserWallet } from '../types';
import { DEFAULT_HEADER_FOOTER_CONFIG } from '../data/featureDefaults';
import { useTheme } from '../context/ThemeContext';

import { Babu22Logo } from './Babu22Logo';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  wallet: UserWallet;
  activeNav: string;
  onSelectNav: (nav: string) => void;
  onOpenDeposit: () => void;
  onOpenProfile: () => void;
  onOpenDailySpin: () => void;
  onOpenReferralBox?: () => void;
  isLoggedIn?: boolean;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
  categories?: AppCategoryItem[];
  disabledSections?: string[];
  headerConfig?: HeaderFooterFeatureConfig;
}

export const Navbar: React.FC<NavbarProps> = ({
  wallet,
  activeNav,
  onSelectNav,
  onOpenDeposit,
  onOpenProfile,
  onOpenDailySpin,
  onOpenReferralBox,
  isLoggedIn = true,
  onOpenLogin,
  onOpenRegister,
  categories,
  disabledSections = [],
  headerConfig = DEFAULT_HEADER_FOOTER_CONFIG,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const isCategoryEnabled = (id: string) => {
    if (!categories || categories.length === 0) return true;
    return categories.some((c) => c.id === id && c.isActive !== false);
  };
  const showDailySpin = !disabledSections.includes('daily_spin');
  const showReferralBox = !disabledSections.includes('referral_box');

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-amber-200/80 dark:border-amber-500/35 px-2.5 sm:px-4 lg:px-8 py-1.5 sm:py-2.5 flex items-center justify-between gap-2 transition-colors shadow-sm shadow-amber-500/5 dark:shadow-[0_6px_28px_rgba(245,158,11,0.12)]">
      {/* Brand Logo Emblem and Wordmark */}
      <div className="flex items-center gap-6 min-w-0">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onSelectNav('all');
          }}
          className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0"
        >
          <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 shadow-lg shadow-amber-500/35 group-hover:scale-105 transition-transform flex items-center justify-center overflow-hidden shrink-0">
            <Babu22Logo className="w-full h-full rounded-full" />
          </div>
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-1 font-['Outfit']">
              <span className="text-lg sm:text-2xl font-black italic tracking-wide text-amber-600 dark:text-amber-300">
                {headerConfig.brandName || 'Babu'}
              </span>
              <span className="text-lg sm:text-2xl font-black italic text-rose-600 dark:text-amber-500">
                {headerConfig.brandAccent || '22'}
              </span>
            </div>
            <span className="hidden sm:block text-[10px] text-slate-600 dark:text-amber-200/75 font-semibold tracking-tight mt-0.5">
              {headerConfig.brandTagline || 'অফিসিয়াল ক্যাসিনো পোর্টাল'}
            </span>
          </div>
        </a>

        {/* Navigation links (hidden on mobile, visible on desktop) */}
        <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-700 dark:text-gray-300">
          <button
            onClick={() => onSelectNav('all')}
            className={`transition-colors whitespace-nowrap hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer ${
              activeNav === 'all' ? 'text-amber-600 dark:text-amber-400 font-bold' : ''
            }`}
          >
            সব গেম
          </button>
          {isCategoryEnabled('live') && (
            <button
              onClick={() => onSelectNav('live')}
              className={`transition-colors whitespace-nowrap hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer ${
                activeNav === 'live' ? 'text-amber-600 dark:text-amber-400 font-bold' : ''
              }`}
            >
              লাইভ ক্যাসিনো
            </button>
          )}
          {isCategoryEnabled('crash') && (
            <button
              onClick={() => onSelectNav('crash')}
              className={`transition-colors whitespace-nowrap hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer ${
                activeNav === 'crash' ? 'text-amber-600 dark:text-amber-400 font-bold' : ''
              }`}
            >
              ক্র্যাশ / এভিয়েটর
            </button>
          )}
          {isCategoryEnabled('slots') && (
            <button
              onClick={() => onSelectNav('slots')}
              className={`transition-colors whitespace-nowrap hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer ${
                activeNav === 'slots' ? 'text-amber-600 dark:text-amber-400 font-bold' : ''
              }`}
            >
              স্লটস
            </button>
          )}
          {isCategoryEnabled('roulette') && (
            <button
              onClick={() => onSelectNav('roulette')}
              className={`transition-colors whitespace-nowrap hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer ${
                activeNav === 'roulette' ? 'text-amber-600 dark:text-amber-400 font-bold' : ''
              }`}
            >
              রুলেট
            </button>
          )}
          {showDailySpin && (
            <button
              onClick={onOpenDailySpin}
              className="flex items-center gap-1 text-amber-600 dark:text-amber-300 hover:text-amber-700 dark:hover:text-amber-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>দৈনিক স্পিন</span>
            </button>
          )}
          {onOpenReferralBox && showReferralBox && (
            <button
              type="button"
              onClick={onOpenReferralBox}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 border border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>রেফার বক্স (50%)</span>
            </button>
          )}
        </nav>
      </div>

      {/* Primary actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {headerConfig.showPwaInstall && (
          <div className="hidden md:block">
            <PWAInstallButton />
          </div>
        )}
        {headerConfig.showThemeToggle && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              toggleTheme();
            }}
            aria-label={isDark ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
            title={isDark ? 'লাইট মোড (Light Mode)' : 'ডার্ক মোড (Dark Mode)'}
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] sm:min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-amber-300 text-xs font-bold transition-all active:scale-95 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="hidden xl:inline">লাইট</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-700 shrink-0" />
                <span className="hidden xl:inline">ডার্ক</span>
              </>
            )}
          </button>
        )}

        {isLoggedIn ? (
          <>
            {/* VIP Tier Badge */}
            <div
              onClick={onOpenProfile}
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 bg-gradient-to-r from-amber-100/90 via-yellow-50 to-amber-100/90 dark:from-amber-500/10 dark:via-yellow-400/15 dark:to-amber-500/10 hover:brightness-95 dark:hover:from-amber-500/20 dark:hover:to-yellow-400/25 border border-amber-400/70 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 rounded-xl cursor-pointer transition-all active:scale-95 shadow-sm"
              title="ভিআইপি স্ট্যাটাস দেখুন"
            >
              <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-extrabold">{wallet.vipTier} VIP</span>
              <span className="text-[10px] text-amber-700 dark:text-amber-400/80 font-mono">({wallet.vipPoints} pts)</span>
            </div>

            {/* Balance Display: Real Deposited Balance Only */}
            {wallet.balance > 0 ? (
              <div
                onClick={onOpenProfile}
                className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 border border-emerald-400/70 dark:border-emerald-500/50 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl cursor-pointer transition-colors shadow-sm"
                title="আপনার ওয়ালেট ব্যালেন্স"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-mono font-black text-[11px] sm:text-sm text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                  ৳{wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            ) : (
              <button
                onClick={onOpenDeposit}
                className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-amber-400/70 dark:border-amber-500/30 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-amber-800 dark:text-amber-400 transition-colors cursor-pointer whitespace-nowrap"
                title="ডিপোজিট করুন"
              >
                <Wallet className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold">
                  <span className="hidden sm:inline">ব্যালেন্স: </span>
                  <strong className="text-slate-700 dark:text-amber-200 font-mono font-bold">৳০.০০</strong>
                </span>
              </button>
            )}

            {/* Deposit Button */}
            <button
              onClick={onOpenDeposit}
              className="flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-sm font-black text-slate-950 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 rounded-lg sm:rounded-xl shadow-md shadow-amber-500/25 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>ডিপোজিট</span>
            </button>

            {/* Profile Avatar Trigger */}
            <button
              onClick={onOpenProfile}
              className="w-8 h-8 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-gray-300 transition-colors cursor-pointer shrink-0"
              title="প্রোফাইল"
            >
              <User className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenLogin?.();
              }}
              className="group relative inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-bold text-slate-900 dark:text-amber-100 hover:text-black dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-gradient-to-b dark:from-[#1a2338] dark:via-[#111829] dark:to-[#0a0f1c] border border-amber-500/60 dark:border-amber-400/45 hover:border-amber-500 dark:hover:border-amber-300/85 rounded-xl shadow-sm active:scale-[0.97] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-md bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                <LogIn className="w-3 h-3 text-amber-700 dark:text-amber-300" />
              </span>
              <span>লগইন</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenRegister?.();
              }}
              className="auth-btn-sheen group relative inline-flex items-center gap-1.5 px-5 py-2 min-h-[40px] text-sm font-black text-slate-950 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:via-yellow-200 hover:to-amber-300 border border-yellow-200/70 rounded-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_6px_20px_rgba(245,158,11,0.35)] active:scale-[0.97] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-md bg-slate-950/15 border border-slate-950/20 flex items-center justify-center">
                <UserPlus className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
              </span>
              <span>রেজিস্ট্রেশন</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
