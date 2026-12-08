import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  LogIn,
  LogOut,
  Headphones,
  Smartphone,
  Crown,
  Bell,
  Wallet,
  Plus,
  ArrowUpRight,
  RefreshCw,
  Eye,
  EyeOff,
  Clock,
  Sparkles,
  HelpCircle,
  UserPlus,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { UserWallet, HeaderFooterFeatureConfig } from '../types';
import { DEFAULT_HEADER_FOOTER_CONFIG } from '../data/featureDefaults';
import { sound } from '../utils/audio';
import { useTheme } from '../context/ThemeContext';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginToolbarProps {
  isLoggedIn: boolean;
  wallet: UserWallet;
  onRefreshBalance?: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenForgotPassword: () => void;
  onDirectLogin: (username: string, pass: string) => boolean;
  onLogout: () => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenProfile: () => void;
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount?: number;
  onShowToast?: (msg: string) => void;
  headerConfig?: HeaderFooterFeatureConfig;
  supportActive?: boolean;
  notificationsActive?: boolean;
}

export const LoginToolbar: React.FC<LoginToolbarProps> = ({
  isLoggedIn,
  wallet,
  onRefreshBalance,
  onOpenLogin,
  onOpenRegister,
  onOpenForgotPassword,
  onDirectLogin,
  onLogout,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenProfile,
  onOpenSupport,
  onOpenNotifications,
  unreadNotificationsCount = 3,
  onShowToast,
  headerConfig = DEFAULT_HEADER_FOOTER_CONFIG,
  supportActive = true,
  notificationsActive = true,
}) => {
  // Inline login fields state for top toolbar
  const [toolbarUsername, setToolbarUsername] = useState('');
  const [toolbarPassword, setToolbarPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Live Bangladesh (GMT+6) Clock
  const [currentTime, setCurrentTime] = useState('');

  // Balance refreshing animation
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);

  // Global audio state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => sound.isEnabled());

  useEffect(() => {
    return sound.subscribe(setSoundEnabled);
  }, []);

  // Language state (persisted)
  const [language, setLanguage] = useState<'bn' | 'en'>(() => {
    try {
      const saved = localStorage.getItem('babu22_lang_v1');
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format in GMT+6 (Asia/Dhaka)
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };
      try {
        const timeStr = new Intl.DateTimeFormat('en-GB', options).format(now);
        setCurrentTime(`${timeStr} (GMT+6)`);
      } catch {
        setCurrentTime(now.toLocaleTimeString() + ' (GMT+6)');
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleInlineLogin = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    if (!toolbarUsername.trim()) {
      onShowToast?.('দয়া করে আপনার ইউজারনেম বা মোবাইল নম্বর দিন');
      onOpenLogin();
      return;
    }
    if (!toolbarPassword.trim()) {
      onShowToast?.('দয়া করে আপনার পাসওয়ার্ড দিন');
      onOpenLogin();
      return;
    }

    const success = onDirectLogin(toolbarUsername.trim(), toolbarPassword.trim());
    if (success) {
      setToolbarPassword('');
    }
  };

  const handleRefreshBalance = () => {
    sound.playClick();
    setIsRefreshingBalance(true);
    onRefreshBalance?.();
    setTimeout(() => {
      setIsRefreshingBalance(false);
    }, 600);
  };

  const isGuestSession = !isLoggedIn || wallet.username === 'খেলোয়াড়_২২';
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-[#06070c] dark:via-[#150e04] dark:to-[#06070c] border-b border-amber-200/80 dark:border-amber-500/35 text-slate-700 dark:text-amber-100/90 text-xs py-1.5 px-2 sm:px-6 lg:px-8 z-50 relative selection:bg-amber-500 selection:text-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-1 sm:gap-3 flex-nowrap overflow-x-auto no-scrollbar">
        {/* Left Section: Live Clock (desktop), Support, App Download (desktop), Language (desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-3 text-[11px] text-slate-600 dark:text-amber-200/75 shrink-0 flex-nowrap">
          {/* Live Bangladesh Time */}
          {headerConfig.showClockInToolbar && (
            <div className="hidden lg:flex items-center gap-1.5 font-mono text-slate-700 dark:text-amber-200/90 bg-white dark:bg-[#0d0f17] px-2 py-0.5 rounded border border-slate-200 dark:border-amber-500/30 shadow-2xs whitespace-nowrap">
              <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span className="tabular-nums tracking-wide">{currentTime || '15:30:00 (GMT+6)'}</span>
            </div>
          )}

          {/* 24/7 Live Customer Support Trigger */}
          {supportActive && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenSupport();
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 text-amber-800 dark:text-amber-200 hover:text-amber-950 dark:hover:text-white transition-colors bg-amber-100/90 hover:bg-amber-200/80 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-500/40 group cursor-pointer whitespace-nowrap shrink-0"
              title="২৪/৭ লাইভ চ্যাট সাপোর্ট"
            >
              <Headphones className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
              <span className="font-bold text-[10px] sm:text-[11px] hidden sm:inline">
                {headerConfig.supportBtnLabel || '২৪/৭ সাপোর্ট'}
              </span>
              <span className="font-bold text-[10px] sm:hidden">সাপোর্ট</span>
            </button>
          )}

          {/* Mobile/Desktop PWA Install Trigger */}
          {headerConfig.showPwaInstall && <PWAInstallButton compact onShowGuideToast={onShowToast} />}

          {/* Language selector toggle */}
          {headerConfig.showLanguageToggle && (
            <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-900 rounded p-0.5 border border-slate-300 dark:border-slate-800 text-[10px] shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setLanguage('bn');
                  try {
                    localStorage.setItem('babu22_lang_v1', 'bn');
                  } catch {}
                  onShowToast?.('ভাষা বাংলা নির্ধারণ করা হয়েছে');
                }}
                className={`px-1.5 py-0.5 rounded transition-all font-bold cursor-pointer whitespace-nowrap ${
                  language === 'bn'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-gray-200'
                }`}
              >
                🇧🇩 বাংলা
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setLanguage('en');
                  try {
                    localStorage.setItem('babu22_lang_v1', 'en');
                  } catch {}
                  onShowToast?.('Language set to English');
                }}
                className={`px-1.5 py-0.5 rounded transition-all font-bold cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-gray-200'
                }`}
              >
                🇬🇧 EN
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Login, Registration (or Signed-In Actions) + Mode Toggle — Always Single Line */}
        <div className="flex items-center gap-1 sm:gap-2 ml-auto shrink-0 flex-nowrap">
          {!isGuestSession ? (
            /* Signed In Account Controls (single horizontal line) */
            <div className="flex items-center gap-1 sm:gap-2 flex-nowrap">
              {/* User greeting with VIP Tier */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenProfile();
                }}
                className="flex items-center gap-1 text-xs text-slate-800 dark:text-gray-200 cursor-pointer hover:text-amber-700 dark:hover:text-amber-400 transition-colors group shrink-0"
                title="প্রোফাইল বিবরণ দেখুন"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 font-black text-[10px] sm:text-[11px] flex items-center justify-center shadow shrink-0">
                  {wallet.username ? wallet.username[0] : 'U'}
                </div>
                <span className="font-bold text-[10px] sm:text-[11px] text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 truncate max-w-[64px] sm:max-w-[110px]">
                  {wallet.username}
                </span>
                <span className="hidden sm:inline-flex items-center gap-0.5 text-[9px] text-amber-700 dark:text-amber-400 font-semibold whitespace-nowrap">
                  <Crown className="w-2.5 h-2.5" />
                  {wallet.vipTier}
                </span>
              </button>

              {/* Main Balance with quick refresh */}
              <div className="hidden sm:flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400/70 dark:border-emerald-500/40 rounded-lg px-2 py-0.5 shadow-sm whitespace-nowrap">
                <span className="font-mono font-black text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                  ৳ {wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <button
                  type="button"
                  onClick={handleRefreshBalance}
                  className={`p-0.5 text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-transform cursor-pointer ${
                    isRefreshingBalance ? 'animate-spin' : ''
                  }`}
                  title="ব্যালেন্স রিফ্রেশ"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                </button>
              </div>

              {/* Quick Withdraw Shortcut */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenWithdraw();
                }}
                className="hidden md:inline-flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-gray-200 font-bold text-[11px] rounded-lg border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                title="উত্তোলন"
              >
                <ArrowUpRight className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>উত্তোলন</span>
              </button>

              {/* Notification / Inbox button */}
              {notificationsActive && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenNotifications();
                  }}
                  className="relative p-1 text-slate-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer shrink-0"
                  title="নোটিফিকেশন ও অফার"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 text-white rounded-full text-[8px] font-black flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>
              )}

              {/* Logout button */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onLogout();
                }}
                className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-700 dark:text-amber-200/80 hover:text-rose-600 dark:hover:text-red-400 transition-colors px-2 py-1 rounded-lg border border-slate-200 dark:border-amber-500/25 hover:bg-rose-50 dark:hover:bg-red-950/30 cursor-pointer whitespace-nowrap shrink-0"
                title="লগআউট করুন"
              >
                <LogOut className="w-3 h-3" />
                <span>লগআউট</span>
              </button>
            </div>
          ) : (
            /* Login & Registration Buttons in One Line */
            <div className="flex items-center gap-1 sm:gap-2 flex-nowrap shrink-0">
              {/* Desktop Inline Login Toolbar Form */}
              <form onSubmit={handleInlineLogin} className="hidden xl:flex items-center gap-1.5">
                <div className="relative">
                  <User className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
                  <input
                    type="text"
                    value={toolbarUsername}
                    onChange={(e) => setToolbarUsername(e.target.value)}
                    placeholder="ইউজারনেম / মোবাইল"
                    className="w-32 bg-white dark:bg-slate-900 border border-slate-300 dark:border-gray-700 rounded px-2 py-1 pl-6 text-[11px] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={toolbarPassword}
                    onChange={(e) => setToolbarPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড"
                    className="w-28 bg-white dark:bg-slate-900 border border-slate-300 dark:border-gray-700 rounded px-2 py-1 pl-6 pr-6 text-[11px] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-gray-500 dark:hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="group inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-amber-50 dark:bg-gradient-to-b dark:from-[#1d2740] dark:to-[#0f1628] text-slate-900 dark:text-amber-200 dark:hover:text-white font-extrabold text-[11px] rounded-lg border border-amber-400/70 dark:border-amber-400/50 hover:border-amber-500 dark:hover:border-amber-300/80 shadow-xs active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3 h-3 text-amber-600 dark:text-amber-300 stroke-[2.5]" />
                  <span>লগইন</span>
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenForgotPassword();
                }}
                className="hidden 2xl:inline text-[10px] text-slate-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors underline-offset-2 hover:underline whitespace-nowrap"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </button>

              {/* Login Button (always 1-line on mobile & tablet) */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenLogin();
                }}
                className="xl:hidden group inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-white hover:bg-amber-50 dark:bg-gradient-to-b dark:from-[#1a2338] dark:to-[#0d1322] text-slate-900 dark:text-amber-100 dark:hover:text-white border border-amber-400/70 dark:border-amber-400/45 hover:border-amber-500 dark:hover:border-amber-300/80 font-bold text-[10px] sm:text-[11px] rounded-lg shadow-xs active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3 h-3 text-amber-600 dark:text-amber-300 shrink-0" />
                <span>লগইন</span>
              </button>

              {/* Sign Up / Registration Button */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenRegister();
                }}
                className="auth-btn-sheen group inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:via-yellow-200 hover:to-amber-300 text-slate-950 font-black text-[10px] sm:text-[11px] rounded-lg border border-yellow-200/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_3px_10px_rgba(245,158,11,0.3)] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus className="w-3 h-3 text-slate-950 stroke-[2.5] shrink-0" />
                <span>রেজিস্ট্রেশন</span>
              </button>
            </div>
          )}

          {/* Master Audio Toggle */}
          {headerConfig.showAudioToggle && (
            <button
              type="button"
              onClick={() => {
                const next = sound.toggleMute();
                onShowToast?.(next ? 'গেম সাউন্ড চালু করা হয়েছে' : 'গেম সাউন্ড মিউট করা হয়েছে');
              }}
              aria-label={soundEnabled ? 'সাউন্ড বন্ধ করুন' : 'সাউন্ড চালু করুন'}
              title={soundEnabled ? 'সাউন্ড চালু' : 'সাউন্ড মিউট'}
              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#111524] dark:hover:bg-[#1b2238] border border-amber-300/70 dark:border-amber-500/40 text-slate-800 dark:text-amber-300 transition-all active:scale-95 shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          )}

          {/* Theme Mode Toggle */}
          {headerConfig.showThemeToggle && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                toggleTheme();
              }}
              aria-label={isDark ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
              title={isDark ? 'লাইট মোড (Light Mode)' : 'ডার্ক মোড (Dark Mode)'}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#111524] dark:hover:bg-[#1b2238] border border-amber-300/70 dark:border-amber-500/40 text-slate-800 dark:text-amber-300 text-[10px] sm:text-[11px] font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>মুড</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-slate-700 shrink-0" />
                  <span>মুড</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
