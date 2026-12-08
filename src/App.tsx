import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { TopPromoCarousel } from './components/TopPromoCarousel';
import { ReferralBoxSection } from './components/ReferralBoxSection';
import { ReferralBoxModal } from './components/ReferralBoxModal';
import { CategoryFilter } from './components/CategoryFilter';
import { GameCard } from './components/GameCard';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { DailySpinModal, SpinRewardResult } from './components/DailySpinModal';
import { DailySpinTopSection } from './components/DailySpinTopSection';
import { JackpotSpinTopSection } from './components/JackpotSpinTopSection';
import { JackpotSpinModal, JackpotSpinRewardResult } from './components/JackpotSpinModal';
import { TopVerticalPromoTicker } from './components/TopVerticalPromoTicker';
import { TopDynamicBannerStrip } from './components/TopDynamicBannerStrip';
import { TopJackpotWinStrip } from './components/TopJackpotWinStrip';
import { UserProfileModal } from './components/UserProfileModal';
import { SlotShowcaseSection, SlotLaunchInfo } from './components/SlotShowcaseSection';
import { RouletteShowcaseSection } from './components/RouletteShowcaseSection';
import {
  SlotRouletteStatusModal,
  SlotRouletteTarget,
} from './components/SlotRouletteStatusModal';
import { JackpotWinnersSection } from './components/JackpotWinnersSection';
import { Footer } from './components/Footer';

// Lazy-loaded Playable Game Engines (Code-Split Chunks)
const AviatorGame = lazy(() =>
  import('./components/games/AviatorGame').then((m) => ({ default: m.AviatorGame }))
);
const SlotMachineGame = lazy(() =>
  import('./components/games/SlotMachineGame').then((m) => ({ default: m.SlotMachineGame }))
);
const RouletteGame = lazy(() =>
  import('./components/games/RouletteGame').then((m) => ({ default: m.RouletteGame }))
);
const MinesGame = lazy(() =>
  import('./components/games/MinesGame').then((m) => ({ default: m.MinesGame }))
);
const DiceGame = lazy(() =>
  import('./components/games/DiceGame').then((m) => ({ default: m.DiceGame }))
);
const LiveInteractiveTable = lazy(() =>
  import('./components/LiveInteractiveTable').then((m) => ({ default: m.LiveInteractiveTable }))
);
const Babu22Game = lazy(() =>
  import('./components/games/Babu22Game').then((m) => ({ default: m.Babu22Game }))
);
const Under7Game = lazy(() =>
  import('./components/games/Under7Game').then((m) => ({ default: m.Under7Game }))
);
const GatesOfOlympusGame = lazy(() =>
  import('./components/games/GatesOfOlympusGame').then((m) => ({
    default: m.GatesOfOlympusGame,
  }))
);
const BigBassBonanzaGame = lazy(() =>
  import('./components/games/BigBassBonanzaGame').then((m) => ({
    default: m.BigBassBonanzaGame,
  }))
);
const StarlightPrincessGame = lazy(() =>
  import('./components/games/StarlightPrincessGame').then((m) => ({
    default: m.StarlightPrincessGame,
  }))
);
const GatesOfHadesGame = lazy(() =>
  import('./components/games/GatesOfHadesGame').then((m) => ({ default: m.GatesOfHadesGame }))
);
const FortuneTigerGame = lazy(() =>
  import('./components/games/FortuneTigerGame').then((m) => ({ default: m.FortuneTigerGame }))
);
const FortuneGems3Game = lazy(() =>
  import('./components/games/FortuneGems3Game').then((m) => ({ default: m.FortuneGems3Game }))
);
const PlinkoGame = lazy(() =>
  import('./components/games/PlinkoGame').then((m) => ({ default: m.PlinkoGame }))
);
const RodeoCrashGame = lazy(() =>
  import('./components/games/RodeoCrashGame').then((m) => ({ default: m.RodeoCrashGame }))
);
const GunsmithGame = lazy(() =>
  import('./components/games/GunsmithGame').then((m) => ({ default: m.GunsmithGame }))
);
const CowboyCrashGame = lazy(() =>
  import('./components/games/CowboyCrashGame').then((m) => ({ default: m.CowboyCrashGame }))
);
const CrownOfAnuketGame = lazy(() =>
  import('./components/games/CrownOfAnuketGame').then((m) => ({ default: m.CrownOfAnuketGame }))
);
const BoomChestGame = lazy(() =>
  import('./components/games/BoomChestGame').then((m) => ({ default: m.BoomChestGame }))
);
const CowCrashGame = lazy(() =>
  import('./components/games/CowCrashGame').then((m) => ({ default: m.CowCrashGame }))
);
const BaccaratGame = lazy(() =>
  import('./components/games/BaccaratGame').then((m) => ({ default: m.BaccaratGame }))
);
const DriftyGame = lazy(() =>
  import('./components/games/DriftyGame').then((m) => ({ default: m.DriftyGame }))
);
const ElevatorGame = lazy(() =>
  import('./components/games/ElevatorGame').then((m) => ({ default: m.ElevatorGame }))
);
const ChargeBuffaloGame = lazy(() =>
  import('./components/games/ChargeBuffaloGame').then((m) => ({ default: m.ChargeBuffaloGame }))
);
const SuperAceGame = lazy(() =>
  import('./components/games/SuperAceGame').then((m) => ({ default: m.SuperAceGame }))
);
import { VipUpgradeToast } from './components/VipUpgradeToast';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  FirebaseUser,
  testFirestoreConnection,
} from './firebase';

// Login Toll Bar and Auth / Support Components
import { LoginToolbar } from './components/LoginToolbar';
import { AuthModal, AuthTab } from './components/AuthModal';
import { LiveSupportModal } from './components/LiveSupportModal';
import { NotificationModal } from './components/NotificationModal';
import type { EmailReviewParams } from './components/AdminReviewPage';
const AdminReviewPage = lazy(() =>
  import('./components/AdminReviewPage').then((m) => ({ default: m.AdminReviewPage }))
);
const AdminPanelPage = lazy(() =>
  import('./components/AdminPanelPage').then((m) => ({ default: m.AdminPanelPage }))
);

import { GAMES_CATALOG } from './data/games';
import { DEFAULT_APP_FEATURES_CONFIG } from './data/featureDefaults';
import {
  GameCategory,
  GameItem,
  GameProvider,
  Transaction,
  UserWallet,
  AppSettingsRecord,
  PostgresDepositRecord,
  PostgresWithdrawalRecord,
  AppCategoryItem,
  AppSectionConfig,
  AppFeaturesConfig,
} from './types';
import { Sparkles, Trophy, X } from 'lucide-react';
import { sound } from './utils/audio';
import { getTierForPoints, getTierRank, VIPTier } from './utils/vip';
import { getOrGenerateUserReferralCode } from './utils/referral';

const INITIAL_WALLET: UserWallet = {
  balance: 0.0,
  bonusBalance: 0.0,
  totalWon: 0.0,
  totalBet: 0.0,
  vipPoints: 0,
  username: 'খেলোয়াড়_২২',
  vipTier: 'ব্রোঞ্জ',
};

const INITIAL_TRANSACTIONS: Transaction[] = [];

const GameArenaLoader: React.FC<{ title?: string; onCancel?: () => void }> = ({
  title = 'গেম অ্যারেনা লোড হচ্ছে...',
  onCancel,
}) => (
  <div
    data-keep-dark="true"
    className="min-h-screen w-full bg-[#07090f] text-amber-50 flex flex-col items-center justify-center p-6 text-center animate-lobby-enter"
  >
    <div className="relative w-16 h-16 mb-4 flex items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-amber-500/20" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-400 animate-spin" />
      <Sparkles className="w-6 h-6 text-amber-400" />
    </div>
    <h2 className="font-['Outfit'] text-base sm:text-lg font-extrabold text-amber-200 tracking-wide">
      {title}
    </h2>
    <p className="text-xs text-slate-400 mt-1">
      হাই-স্পিড গেম ইঞ্জিন প্রস্তুত করা হচ্ছে...
    </p>
    {onCancel && (
      <button
        type="button"
        onClick={onCancel}
        className="mt-5 min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
      >
        বাতিল করুন
      </button>
    )}
  </div>
);

export default function App() {
  // Wallet & persistence: starts at 0.00. Only shows real deposit amounts.
  const [wallet, setWallet] = useState<UserWallet>(() => {
    try {
      localStorage.removeItem('20bets_wallet');
      const saved = localStorage.getItem('babu22_wallet_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.balance === 'number' && parsed.balance !== 5000) {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }
    return INITIAL_WALLET;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      localStorage.removeItem('20bets_transactions');
      const saved = localStorage.getItem('babu22_transactions_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return INITIAL_TRANSACTIONS;
  });

  // Track used deposit transaction IDs to prevent reuse
  const [usedTrxIds, setUsedTrxIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('babu22_used_trx_ids_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });

  // Active game state
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [slotRouletteModalTarget, setSlotRouletteModalTarget] =
    useState<SlotRouletteTarget | null>(null);

  // Filters & Search
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>('all');
  const [selectedProvider, setSelectedProvider] = useState<GameProvider>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [isDepositOpen, setIsDepositOpen] = useState<boolean>(false);
  const [depositNotice, setDepositNotice] = useState<string | null>(null);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState<boolean>(false);
  const [isDailySpinOpen, setIsDailySpinOpen] = useState<boolean>(false);
  const [isJackpotSpinOpen, setIsJackpotSpinOpen] = useState<boolean>(false);
  const [isReferralOpen, setIsReferralOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isAdminPanelRoute, setIsAdminPanelRoute] = useState<boolean>(() => {
    try {
      const clean = window.location.pathname.replace(/\/+$/, '') || '/';
      return clean === '/admin' || clean === '/admin-panel';
    } catch {
      return false;
    }
  });
  const [catalogGames, setCatalogGames] = useState<GameItem[]>(GAMES_CATALOG);
  const [appCategories, setAppCategories] = useState<AppCategoryItem[]>([]);
  const [appSections, setAppSections] = useState<AppSectionConfig[]>([]);
  const [appFeatures, setAppFeatures] = useState<AppFeaturesConfig>(DEFAULT_APP_FEATURES_CONFIG);
  const [emailReviewParams, setEmailReviewParams] = useState<EmailReviewParams | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const isReviewPath = window.location.pathname.startsWith('/admin/review');
      const rawType = (params.get('type') || 'deposit').trim().toLowerCase();
      const reqId = (params.get('requestId') || '').trim();
      const tok = (params.get('token') || '').trim();
      const act = (params.get('action') || '').trim().toLowerCase();
      if (isReviewPath || (reqId && tok)) {
        return {
          requestType: rawType === 'withdraw' ? 'withdraw' : 'deposit',
          requestId: reqId,
          token: tok,
          action: act === 'reject' ? 'reject' : 'approve',
        };
      }
    } catch {
      // Ignore SSR/URL errors
    }
    return null;
  });

  // Firebase Auth & PostgreSQL sync state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [playerUid] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('babu22_player_uid_v1');
      if (saved && /^babu22_[a-zA-Z0-9_-]{6,48}$/.test(saved)) {
        return saved;
      }
      const generated = `babu22_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      localStorage.setItem('babu22_player_uid_v1', generated);
      return generated;
    } catch {
      return `babu22_${Date.now().toString(36)}`;
    }
  });
  const [myDeposits, setMyDeposits] = useState<PostgresDepositRecord[]>([]);
  const prevDepositStatusesRef = React.useRef<Record<string, string>>({});
  const prevWithdrawalStatusesRef = React.useRef<Record<string, string>>({});
  const inFlightSyncsRef = React.useRef<number>(0);
  const lastWalletMutationAtRef = React.useRef<number>(0);
  const walletUsernameRef = React.useRef<string>(wallet.username);
  const toastTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    walletUsernameRef.current = wallet.username;
  }, [wallet.username]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Daily Spin configurable cooldown state (default 24 hours)
  const DAILY_SPIN_COOLDOWN_MS =
    Math.max(1, Number(appFeatures.dailySpin.cooldownHours) || 24) * 60 * 60 * 1000;
  const dailySpinStorageKey = `babu22_daily_spin_last_at_${playerUid}`;
  const [lastDailySpinAt, setLastDailySpinAt] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`babu22_daily_spin_last_at_${playerUid}`);
      const parsed = saved ? Number(saved) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });
  const [spinClockNow, setSpinClockNow] = useState<number>(() => Date.now());
  const dailySpinRemainingMs = useMemo(() => {
    if (!lastDailySpinAt) return 0;
    return Math.max(0, lastDailySpinAt + DAILY_SPIN_COOLDOWN_MS - spinClockNow);
  }, [lastDailySpinAt, spinClockNow, DAILY_SPIN_COOLDOWN_MS]);

  useEffect(() => {
    if (!lastDailySpinAt) return;
    const endsAt = lastDailySpinAt + DAILY_SPIN_COOLDOWN_MS;
    if (Date.now() >= endsAt) return;
    setSpinClockNow(Date.now());
    const timer = window.setInterval(() => {
      const now = Date.now();
      setSpinClockNow(now);
      if (now >= endsAt) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lastDailySpinAt, DAILY_SPIN_COOLDOWN_MS]);

  const handleDailySpinStart = () => {
    const now = Date.now();
    setLastDailySpinAt(now);
    setSpinClockNow(now);
    try {
      localStorage.setItem(dailySpinStorageKey, String(now));
    } catch {
      // Ignore storage errors
    }
  };

  // Jackpot Spin (horizontal rotating wheel above Daily Free Spin, dynamic admin config)
  const JACKPOT_SPIN_COOLDOWN_MS =
    Math.max(1, Number(appFeatures.jackpotSpin.cooldownHours) || 24) * 60 * 60 * 1000;
  const jackpotSpinStorageKey = `babu22_jackpot_spin_last_at_${playerUid}`;
  const [lastJackpotSpinAt, setLastJackpotSpinAt] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`babu22_jackpot_spin_last_at_${playerUid}`);
      const parsed = saved ? Number(saved) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });
  const jackpotSpinRemainingMs = useMemo(() => {
    if (!lastJackpotSpinAt) return 0;
    return Math.max(0, lastJackpotSpinAt + JACKPOT_SPIN_COOLDOWN_MS - spinClockNow);
  }, [lastJackpotSpinAt, spinClockNow, JACKPOT_SPIN_COOLDOWN_MS]);

  useEffect(() => {
    if (!lastJackpotSpinAt) return;
    const endsAt = lastJackpotSpinAt + JACKPOT_SPIN_COOLDOWN_MS;
    if (Date.now() >= endsAt) return;
    setSpinClockNow(Date.now());
    const timer = window.setInterval(() => {
      const now = Date.now();
      setSpinClockNow(now);
      if (now >= endsAt) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lastJackpotSpinAt, JACKPOT_SPIN_COOLDOWN_MS]);

  const handleJackpotSpinStart = () => {
    const now = Date.now();
    setLastJackpotSpinAt(now);
    setSpinClockNow(now);
    try {
      localStorage.setItem(jackpotSpinStorageKey, String(now));
    } catch {
      // Ignore storage errors
    }
  };

  const approvedDepositTotal = useMemo(
    () =>
      myDeposits
        .filter((d) => d.status === 'approved')
        .reduce((acc, d) => acc + Number(d.amount || 0), 0),
    [myDeposits]
  );
  const minJackpotReq = Math.max(0, Number(appFeatures.jackpotSpin.minDepositRequired) || 500);
  const hasMinJackpotDeposit = wallet.balance >= minJackpotReq || approvedDepositTotal >= minJackpotReq;

  // Login Toll Bar & Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('babu22_is_logged_in_v1');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<AuthTab>('login');
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(3);

  // Toast notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // VIP Upgrade Toast Notification
  const [vipUpgradeInfo, setVipUpgradeInfo] = useState<{
    newTier: VIPTier;
    points: number;
    prevTier?: VIPTier;
  } | null>(null);

  // Dynamic App Settings synchronized from Firestore
  const [appSettings, setAppSettings] = useState<AppSettingsRecord>({
    bkashNumber: '01889-421782',
    nagadNumber: '01712-984321',
    rocketNumber: '01911-345678-9',
    upayNumber: '01622-778899',
    minDeposit: 200,
    maxDeposit: 50000,
    minWithdrawal: 500,
    maxWithdrawal: 25000,
    maintenanceMode: false,
    announcement: 'স্বাগতম Babu22 ক্যাসিনো ও স্পোর্টসবুকে! বিকাশ ও নগদে ১ মিনিটে ইনস্ট্যান্ট ডিপোজিট ও নিরাপদ উত্তোলন।',
  });

  const fetchMe = React.useCallback(async (userOverride?: FirebaseUser | null, usernameOverride?: string) => {
    const activeUser = userOverride !== undefined ? userOverride : auth.currentUser;
    const requestStartedAt = Date.now();
    try {
      const headers: Record<string, string> = {};
      if (activeUser) {
        const token = await activeUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      } else {
        headers['x-player-uid'] = playerUid;
        headers['x-player-name'] = encodeURIComponent(
          usernameOverride || walletUsernameRef.current || 'খেলোয়াড়_২২'
        );
      }

      const res = await fetch('/api/me', { headers });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.success || !data.user) return;

      const serverDeposits: Transaction[] = Array.isArray(data.deposits)
        ? (data.deposits as PostgresDepositRecord[]).map((d) => ({
            id: `pg-dep-${d.id}`,
            type: 'deposit',
            amount: Number(d.amount),
            method: d.method,
            status:
              d.status === 'approved'
                ? 'সফল'
                : d.status === 'rejected'
                ? 'বাতিল'
                : 'প্রক্রিয়াধীন',
            timestamp: new Date(d.createdAt).toLocaleString('en-GB', {
              dateStyle: 'short',
              timeStyle: 'short',
            }),
            note: `${d.method} ডিপোজিট (TrxID: ${d.trxId})${d.status === 'rejected' && d.rejectionReason ? ` · ${d.rejectionReason}` : ''}`,
            trxId: d.trxId,
          }))
        : [];

      if (Array.isArray(data.deposits)) {
        const nextDeposits = data.deposits as PostgresDepositRecord[];
        const prevMap = prevDepositStatusesRef.current;
        if (Object.keys(prevMap).length > 0) {
          for (const dep of nextDeposits) {
            const key = dep.requestCode || String(dep.id);
            const prevStatus = prevMap[key];
            if (prevStatus === 'pending' && dep.status === 'approved') {
              const msg = `✅ আপনার ৳${Number(dep.amount).toLocaleString('en-US')} ডিপোজিট Approve হয়েছে! ব্যালেন্স আপডেট করা হয়েছে।`;
              setToastMsg(msg);
              setTimeout(() => setToastMsg(prev => (prev === msg ? null : prev)), 5000);
              sound.playWinChime();
            } else if (prevStatus === 'pending' && dep.status === 'rejected') {
              const reasonText = dep.rejectionReason ? ` (${dep.rejectionReason})` : '';
              const msg = `❌ আপনার ৳${Number(dep.amount).toLocaleString('en-US')} ডিপোজিট Reject করা হয়েছে${reasonText}`;
              setToastMsg(msg);
              setTimeout(() => setToastMsg(prev => (prev === msg ? null : prev)), 6000);
              sound.playCrash();
            }
          }
        }
        const updatedMap: Record<string, string> = {};
        for (const dep of nextDeposits) {
          updatedMap[dep.requestCode || String(dep.id)] = dep.status;
        }
        prevDepositStatusesRef.current = updatedMap;
        setMyDeposits(nextDeposits);
      }

      const serverWithdrawals: Transaction[] = Array.isArray(data.withdrawals)
        ? (data.withdrawals as PostgresWithdrawalRecord[]).map((w) => ({
            id: `pg-wth-${w.id}`,
            type: 'withdraw',
            amount: Number(w.amount),
            method: w.method,
            status:
              w.status === 'completed'
                ? 'সফল'
                : w.status === 'rejected'
                ? 'বাতিল'
                : 'প্রক্রিয়াধীন',
            timestamp: new Date(w.createdAt).toLocaleString('en-GB', {
              dateStyle: 'short',
              timeStyle: 'short',
            }),
            note: `${w.method} উত্তোলন (${w.accountNumber})${w.status === 'rejected' && w.rejectionReason ? ` · রিফান্ড (${w.rejectionReason})` : w.status === 'rejected' ? ' · ব্যালেন্স রিফান্ড হয়েছে' : ''}`,
          }))
        : [];

      if (Array.isArray(data.withdrawals)) {
        const nextWithdrawals = data.withdrawals as PostgresWithdrawalRecord[];
        const prevWthMap = prevWithdrawalStatusesRef.current;
        if (Object.keys(prevWthMap).length > 0) {
          for (const wth of nextWithdrawals) {
            const key = wth.requestCode || String(wth.id);
            const prevStatus = prevWthMap[key];
            if (prevStatus === 'pending' && wth.status === 'completed') {
              const msg = `✅ আপনার ৳${Number(wth.amount).toLocaleString('en-US')} উত্তোলন আবেদন Approve হয়েছে!`;
              setToastMsg(msg);
              setTimeout(() => setToastMsg(prev => (prev === msg ? null : prev)), 5000);
              sound.playWinChime();
            } else if (prevStatus === 'pending' && wth.status === 'rejected') {
              const msg = `❌ আপনার ৳${Number(wth.amount).toLocaleString('en-US')} উত্তোলন বাতিল হয়েছে এবং ব্যালেন্স ওয়ালেটে ফেরত দেওয়া হয়েছে।`;
              setToastMsg(msg);
              setTimeout(() => setToastMsg(prev => (prev === msg ? null : prev)), 6000);
              sound.playCrash();
            }
          }
        }
        const updatedWthMap: Record<string, string> = {};
        for (const wth of nextWithdrawals) {
          updatedWthMap[wth.requestCode || String(wth.id)] = wth.status;
        }
        prevWithdrawalStatusesRef.current = updatedWthMap;
      }

      if (Array.isArray(data.deposits) || Array.isArray(data.withdrawals)) {
        setTransactions(prev => {
          const nonServerTx = prev.filter(
            t => !t.id.startsWith('pg-dep-') && !t.id.startsWith('pg-wth-')
          );
          return [...serverDeposits, ...serverWithdrawals, ...nonServerTx];
        });
      }

      if (inFlightSyncsRef.current === 0 && lastWalletMutationAtRef.current <= requestStartedAt) {
        setWallet(prev => ({
          ...prev,
          balance: Number(data.user.balance ?? prev.balance),
          vipPoints: Number(data.user.vipPoints ?? prev.vipPoints),
          vipTier: (data.user.vipTier as VIPTier) || getTierForPoints(Number(data.user.vipPoints ?? 0)),
          username: activeUser ? (data.user.username || prev.username) : (prev.username || data.user.username),
        }));
      }
      if (activeUser) {
        setIsLoggedIn(true);
      }
    } catch {
      // Silent retry on next cycle
    }
  }, [playerUid]);

  const fetchCatalogProducts = React.useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setCatalogGames(data.products);
      }
    } catch {
      // Keep current catalog on transient failure
    }
  }, []);

  const fetchCatalogConfig = React.useCallback(async () => {
    try {
      const res = await fetch('/api/catalog-config');
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.categories)) {
          setAppCategories(data.categories);
        }
        if (Array.isArray(data.sections)) {
          setAppSections(data.sections);
        }
        if (data.features) {
          setAppFeatures(data.features);
        }
      }
    } catch {
      // Keep current config on transient failure
    }
  }, []);

  // Reset selectedCategory to 'all' if the currently active category is disabled/deleted by admin
  useEffect(() => {
    if (
      selectedCategory !== 'all' &&
      appCategories.length > 0 &&
      !appCategories.some(cat => cat.id === selectedCategory && cat.isActive)
    ) {
      setSelectedCategory('all');
    }
  }, [appCategories, selectedCategory]);

  // Fetch live settings, products catalog, categories/sections config, verify Firestore connectivity, and listen to Firebase Auth
  useEffect(() => {
    testFirestoreConnection();
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.settings) setAppSettings(data.settings);
      })
      .catch(() => {});

    fetchCatalogProducts();
    fetchCatalogConfig();

    const unsubscribe = onAuthStateChanged(auth, user => {
      setFirebaseUser(user);
      if (user) {
        fetchMe(user);
      } else {
        setMyDeposits([]);
      }
    });

    const onPopState = () => {
      try {
        const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
        setIsAdminPanelRoute(cleanPath === '/admin' || cleanPath === '/admin-panel');

        const params = new URLSearchParams(window.location.search);
        const isReviewPath = window.location.pathname.startsWith('/admin/review');
        const rawType = (params.get('type') || 'deposit').trim().toLowerCase();
        const reqId = (params.get('requestId') || '').trim();
        const tok = (params.get('token') || '').trim();
        const act = (params.get('action') || '').trim().toLowerCase();
        if (isReviewPath || (reqId && tok)) {
          setEmailReviewParams({
            requestType: rawType === 'withdraw' ? 'withdraw' : 'deposit',
            requestId: reqId,
            token: tok,
            action: act === 'reject' ? 'reject' : 'approve',
          });
        } else {
          setEmailReviewParams(null);
        }
      } catch {
        setEmailReviewParams(null);
        setIsAdminPanelRoute(false);
      }
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      unsubscribe();
      window.removeEventListener('popstate', onPopState);
    };
  }, [fetchMe, fetchCatalogProducts, fetchCatalogConfig]);

  // Periodically sync user wallet & deposit statuses
  useEffect(() => {
    if (!firebaseUser && !isLoggedIn) return;
    fetchMe(firebaseUser);
    const onFocus = () => fetchMe(firebaseUser);
    window.addEventListener('focus', onFocus);
    const interval = setInterval(() => fetchMe(firebaseUser), 8000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, [firebaseUser, isLoggedIn, fetchMe]);

  // Save auth & wallet state
  useEffect(() => {
    localStorage.setItem('babu22_is_logged_in_v1', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('babu22_wallet_v1', JSON.stringify(wallet));
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem('babu22_transactions_v1', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('babu22_used_trx_ids_v1', JSON.stringify(usedTrxIds));
    } catch {
      // Ignore
    }
  }, [usedTrxIds]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToastMsg(prev => (prev === msg ? null : prev));
    }, 3500);
  };

  const syncWalletDelta = React.useCallback(
    async (deltaAmount: number, vipPointsDelta = 0, usernameOverride?: string) => {
      if (!Number.isFinite(deltaAmount) || !Number.isFinite(vipPointsDelta)) return;
      inFlightSyncsRef.current += 1;
      lastWalletMutationAtRef.current = Date.now();
      try {
        const activeUser = auth.currentUser || firebaseUser;
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (activeUser) {
          const token = await activeUser.getIdToken();
          headers.Authorization = `Bearer ${token}`;
        } else {
          headers['x-player-uid'] = playerUid;
          headers['x-player-name'] = encodeURIComponent(
            usernameOverride || walletUsernameRef.current || 'খেলোয়াড়_২২'
          );
        }

        const res = await fetch('/api/wallet/sync', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            deltaAmount,
            vipPointsDelta,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.user && inFlightSyncsRef.current === 1) {
          setWallet(prev => ({
            ...prev,
            balance: Number(data.user.balance ?? prev.balance),
            vipPoints: Number(data.user.vipPoints ?? prev.vipPoints),
            vipTier: (data.user.vipTier as VIPTier) || getTierForPoints(Number(data.user.vipPoints ?? 0)),
          }));
        }
      } catch {
        // Silent retry on next user action
      } finally {
        inFlightSyncsRef.current = Math.max(0, inFlightSyncsRef.current - 1);
      }
    },
    [firebaseUser, playerUid]
  );

  // Auth Handlers for Login Toll Bar
  const handleDirectLogin = (username: string, _pass: string): boolean => {
    setIsLoggedIn(true);
    const clean = username.trim() || wallet.username;
    setWallet(prev => ({
      ...prev,
      username: clean,
    }));
    lastWalletMutationAtRef.current = Date.now();
    fetchMe(firebaseUser, clean);
    showToast(`🎉 স্বাগতম ${clean}! আপনি সফলভাবে লগইন করেছেন।`);
    sound.playWinChime();
    return true;
  };

  const handleLoginSuccess = (username: string) => {
    setIsLoggedIn(true);
    const clean = username.trim() || wallet.username;
    setWallet(prev => ({
      ...prev,
      username: clean,
    }));
    lastWalletMutationAtRef.current = Date.now();
    fetchMe(firebaseUser, clean);
    showToast(`🎉 স্বাগতম ${clean}! আপনি সফলভাবে লগইন করেছেন।`);
    sound.playWinChime();
  };

  const handleRegisterSuccess = (username: string, bonusClaimed?: string) => {
    setIsLoggedIn(true);
    const clean = username.trim() || wallet.username;
    const welcomeBonus = Math.max(0, Number(appFeatures.extras.welcomeBonusAmount) || 0);
    const welcomePoints = Math.max(0, Number(appFeatures.extras.welcomeBonusVipPoints) || 0);
    // Award welcome gift and bonus points
    setWallet(prev => {
      const nextPoints = (prev.vipPoints || 0) + welcomePoints;
      return {
        ...prev,
        username: clean,
        bonusBalance: prev.bonusBalance + welcomeBonus,
        vipPoints: nextPoints,
        vipTier: getTierForPoints(nextPoints),
      };
    });
    if (welcomePoints > 0) {
      syncWalletDelta(0, welcomePoints, clean);
    }
    showToast(
      `🎉 অভিনন্দন ${clean}! আপনার অ্যাকাউন্ট তৈরি হয়েছে এবং ৳${welcomeBonus.toLocaleString('en-US')} ওয়েলকাম গিফট যোগ হয়েছে (${
        bonusClaimed || 'ওয়েলকাম বোনাস'
      })!`
    );
    sound.playWinChime();
  };

  const handleSignInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    setFirebaseUser(result.user);
    setIsLoggedIn(true);
    await fetchMe(result.user);
    showToast(`স্বাগতম ${result.user.displayName || result.user.email}!`);
    sound.playWinChime();
  };

  const handleSignOutGoogle = async () => {
    await signOut(auth);
    setFirebaseUser(null);
    setMyDeposits([]);
  };

  const handleLogout = async () => {
    if (firebaseUser) {
      await handleSignOutGoogle().catch(() => {});
    }
    setIsLoggedIn(false);
    showToast('👋 আপনি সফলভাবে লগআউট করেছেন। যেকোনো গেম খেলতে পুনরায় লগইন করুন।');
    sound.playClick();
  };

  // VIP Points & Tier Progression Dispatcher
  const awardVipPoints = (pointsToAdd: number, _reason?: string, shouldSync = true) => {
    setWallet(prev => {
      const currentPoints = prev.vipPoints || 0;
      const newPoints = Math.max(0, currentPoints + pointsToAdd);
      const oldTier = prev.vipTier || getTierForPoints(currentPoints);
      const newTier = getTierForPoints(newPoints);

      // Check if user crossed a VIP tier threshold!
      if (getTierRank(newTier) > getTierRank(oldTier)) {
        setVipUpgradeInfo({
          newTier,
          points: newPoints,
          prevTier: oldTier,
        });
        sound.playJackpot();
      }

      return {
        ...prev,
        vipPoints: newPoints,
        vipTier: newTier,
      };
    });
    if (shouldSync && pointsToAdd !== 0) {
      syncWalletDelta(0, pointsToAdd);
    }
  };

  // Balance update dispatcher
  const handleUpdateBalance = (amount: number, reason: string) => {
    if (!Number.isFinite(amount)) return;
    setWallet(prev => {
      const newBal = Math.max(0, +(prev.balance + amount).toFixed(2));
      const newWon = amount > 0 ? prev.totalWon + amount : prev.totalWon;
      const newBet = amount < 0 ? prev.totalBet + Math.abs(amount) : prev.totalBet;

      return {
        ...prev,
        balance: newBal,
        totalWon: newWon,
        totalBet: newBet,
      };
    });

    let ptsEarned = 0;
    // Award VIP Points for player action
    if (amount < 0) {
      // Placing bet: 1 VIP point per 25 BDT bet
      ptsEarned = Math.max(1, Math.round(Math.abs(amount) / 25));
      awardVipPoints(ptsEarned, 'বেট স্থাপন', false);
    } else if (amount > 0) {
      // Winning: 1 VIP point per 100 BDT won
      ptsEarned = Math.max(1, Math.round(amount / 100));
      awardVipPoints(ptsEarned, 'গেম জয়', false);
    }

    syncWalletDelta(amount, ptsEarned);

    if (amount > 0) {
      showToast(`+ ৳${amount.toLocaleString('en-US')} জয়ী হয়েছেন! (${reason})`);
      setTransactions(prev => [
        {
          id: `tx-${Date.now()}`,
          type: 'win',
          amount,
          status: 'সফল',
          timestamp: 'এখনই',
          note: reason,
        },
        ...prev,
      ]);
    }
  };

  // Pending Deposit submission handler: Does NOT increment balance until Admin approves
  const handleDepositSubmitted = (deposit: PostgresDepositRecord) => {
    const cleanTrx = (deposit.trxId || '').trim().toUpperCase();
    if (cleanTrx) {
      setUsedTrxIds(prev => (prev.includes(cleanTrx) ? prev : [...prev, cleanTrx]));
    }
    setMyDeposits(prev => [deposit, ...prev.filter(d => d.id !== deposit.id)]);
    setTransactions(prev => [
      {
        id: `pg-dep-${deposit.id}`,
        type: 'deposit',
        amount: Number(deposit.amount),
        method: deposit.method,
        status: 'প্রক্রিয়াধীন',
        timestamp: 'এখনই',
        note: `${deposit.method} ডিপোজিট (TrxID: ${cleanTrx})`,
        trxId: cleanTrx,
      },
      ...prev.filter(t => t.id !== `pg-dep-${deposit.id}`),
    ]);
    setDepositNotice(null);
    showToast(`ডিপোজিট রিকোয়েস্ট 'Pending' হিসেবে সেভ হয়েছে! (TrxID: ${cleanTrx})`);
  };

  const handleWithdrawSuccess = (withdrawal: PostgresWithdrawalRecord, newBalance?: number) => {
    setWallet(prev => ({
      ...prev,
      balance:
        typeof newBalance === 'number' && !Number.isNaN(newBalance)
          ? Number(newBalance.toFixed(2))
          : Math.max(0, +(prev.balance - Number(withdrawal.amount)).toFixed(2)),
    }));

    setTransactions(prev => [
      {
        id: `pg-wth-${withdrawal.id}`,
        type: 'withdraw',
        amount: Number(withdrawal.amount),
        method: withdrawal.method,
        status: 'প্রক্রিয়াধীন',
        timestamp: 'এখনই',
        note: `${withdrawal.method} উত্তোলন (${withdrawal.accountNumber})`,
      },
      ...prev.filter(t => t.id !== `pg-wth-${withdrawal.id}`),
    ]);

    showToast(
      `৳ ${Number(withdrawal.amount).toLocaleString('en-US')} উইথড্রাল আবেদন জমা হয়েছে (অ্যাপ্রুভাল প্রক্রিয়াধীন)`
    );
  };

  const handleRewardWon = (result: SpinRewardResult) => {
    if (result.amount <= 0 || result.type === 'good_luck') {
      showToast('🍀 Good Luck! পরের স্পিনে আবার চেষ্টা করুন।');
      return;
    }

    const spinVipPts = Math.max(0, Number(appFeatures.dailySpin.winVipPoints) || 30);

    setWallet(prev => ({
      ...prev,
      balance: +(prev.balance + result.amount).toFixed(2),
      totalWon: +(prev.totalWon + result.amount).toFixed(2),
    }));

    // Daily spin grants configured VIP points on winning rewards and persists to Postgres
    if (spinVipPts > 0) {
      awardVipPoints(spinVipPts, 'দৈনিক স্পিন বোনাস', false);
    }
    syncWalletDelta(result.amount, spinVipPts);

    const txNote =
      result.type === 'free_game'
        ? `দৈনিক স্পিন: ফ্রি গেম ৳${result.amount} (+${spinVipPts} VIP pts)`
        : `দৈনিক স্পিন বোনাস: ৳${result.amount} (+${spinVipPts} VIP pts)`;

    setTransactions(prev => [
      {
        id: `tx-${Date.now()}`,
        type: 'win',
        amount: result.amount,
        status: 'সফল',
        timestamp: 'এখনই',
        note: txNote,
      },
      ...prev,
    ]);

    showToast(
      result.type === 'free_game'
        ? `🎮 অভিনন্দন! ফ্রি গেম ৳${result.amount} বোনাস জমা হয়েছে! (+${spinVipPts} VIP pts)`
        : `🎉 অভিনন্দন! ৳${result.amount} ফ্রি বোনাস জমা হয়েছে! (+${spinVipPts} VIP pts)`
    );
  };

  const handleOpenJackpotSpin = () => {
    if (!hasMinJackpotDeposit) {
      const msg =
        `জ্যাকপট স্পিন খেলতে আপনার অ্যাকাউন্টে সর্বনিম্ন ৳${minJackpotReq} ডিপোজিট / ব্যালেন্স থাকতে হবে! অনুগ্রহ করে ডিপোজিট করুন।`;
      setDepositNotice(msg);
      showToast(`সর্বনিম্ন ৳${minJackpotReq} ডিপোজিট থাকলেই কেবল জ্যাকপট স্পিন খেলা যাবে!`);
      sound.playCrash();
      setIsDepositOpen(true);
      return;
    }
    sound.playClick();
    setIsJackpotSpinOpen(true);
  };

  const handleJackpotSpinRewardWon = (result: JackpotSpinRewardResult) => {
    if (result.amount <= 0 || result.type === 'good_luck') {
      showToast('🍀 Good Luck! পরের জ্যাকপট স্পিনে আবার চেষ্টা করুন।');
      return;
    }

    const jackpotVipPts = Math.max(0, Number(appFeatures.jackpotSpin.winVipPoints) || 50);
    setWallet((prev) => ({
      ...prev,
      balance: +(prev.balance + result.amount).toFixed(2),
      totalWon: +(prev.totalWon + result.amount).toFixed(2),
    }));

    if (jackpotVipPts > 0) {
      awardVipPoints(jackpotVipPts, 'জ্যাকপট স্পিন বোনাস', false);
    }
    syncWalletDelta(result.amount, jackpotVipPts);

    setTransactions((prev) => [
      {
        id: `tx-jp-${Date.now()}`,
        type: 'win',
        amount: result.amount,
        status: 'সফল',
        timestamp: 'এখনই',
        note: `জ্যাকপট স্পিন জয়: ৳${result.amount.toLocaleString('en-US')}${jackpotVipPts > 0 ? ` (+${jackpotVipPts} VIP pts)` : ''}`,
      },
      ...prev,
    ]);

    showToast(
      `🏆 অভিনন্দন! জ্যাকপট স্পিনে ৳${result.amount.toLocaleString('en-US')} জিতেছেন!${jackpotVipPts > 0 ? ` (+${jackpotVipPts} VIP pts)` : ''}`
    );
  };

  const handleStripAction = (action: string) => {
    switch (action) {
      case 'deposit':
        setIsDepositOpen(true);
        break;
      case 'spin':
        setIsDailySpinOpen(true);
        break;
      case 'jackpot_spin':
        handleOpenJackpotSpin();
        break;
      case 'referral':
        setIsReferralOpen(true);
        break;
      case 'vip':
        if (!isLoggedIn) {
          setAuthModalTab('login');
          setIsAuthModalOpen(true);
        } else {
          setIsProfileOpen(true);
        }
        break;
      case 'aviator':
        handleLaunchAviator();
        break;
      case 'super_ace':
        handleLaunchSuperAce();
        break;
      case 'fortune_tiger':
        handleLaunchFortuneTiger();
        break;
      case 'fortune_gems_3':
        handleLaunchFortuneGems();
        break;
      case 'olympus':
        handleLaunchOlympus();
        break;
      case 'plinko':
        handleLaunchPlinko();
        break;
      case 'roulette':
        handleRouletteShowcaseClick();
        break;
      default:
        setIsDepositOpen(true);
        break;
    }
  };

  const launchGameWithBalanceGuard = (game: GameItem) => {
    const isAllSlotsOrRoulette =
      game.playableType === 'slots' ||
      game.playableType === 'roulette' ||
      game.category === 'roulette';

    if (isAllSlotsOrRoulette) {
      const gameName = game.titleBn || game.titleEn;
      const gameKind: 'slots' | 'roulette' =
        game.playableType === 'roulette' || game.category === 'roulette'
          ? 'roulette'
          : 'slots';
      if (wallet.balance < 10) {
        showToast(`অপর্যাপ্ত ব্যালেন্স! "${gameName}" গেমে প্রবেশ করতে প্রথমে ডিপোজিট করুন।`);
        sound.playCrash();
      } else {
        sound.playClick();
      }
      setSlotRouletteModalTarget({
        title: gameName,
        image: game.image,
        gameKind,
        provider: game.providerLabel || game.provider,
      });
      return;
    }

    const minRequired = Math.max(10, Number(game.minBet) || 10);
    if (wallet.balance < minRequired) {
      const gameName = game.titleBn || game.titleEn;
      setDepositNotice(
        `অপর্যাপ্ত ব্যালেন্স (Insufficient Balance) — "${gameName}" গেমটি খেলতে আপনার অ্যাকাউন্টে কমপক্ষে ৳${minRequired} থাকতে হবে! অনুগ্রহ করে ডিপোজিট করুন।`
      );
      showToast(`অপর্যাপ্ত ব্যালেন্স! "${gameName}" গেমে প্রবেশ করতে প্রথমে ডিপোজিট করুন।`);
      sound.playCrash();
      setIsDepositOpen(true);
      return;
    }
    setActiveGame(game);
    sound.playClick();
  };

  // Fast launch shortcuts
  const handleLaunchAviator = () => {
    const aviatorGame =
      catalogGames.find(g => g.id === 'aviator-spribe') || catalogGames[0] || GAMES_CATALOG[0];
    launchGameWithBalanceGuard(aviatorGame);
  };

  const handleLaunchBabu22 = () => {
    const babuGame =
      catalogGames.find(g => g.id === 'babu22-exclusive') || catalogGames[0] || GAMES_CATALOG[0];
    launchGameWithBalanceGuard(babuGame);
  };

  const handleLaunchUnder7 = () => {
    const under7Game =
      catalogGames.find(g => g.id === 'under-7-up-down') || catalogGames[1] || GAMES_CATALOG[1];
    launchGameWithBalanceGuard(under7Game);
  };

  const handleLaunchOlympus = () => {
    const olympusGame =
      catalogGames.find(g => g.id === 'gates-of-olympus-1000') ||
      catalogGames.find(g => g.id === 'gates-of-olympus') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(olympusGame);
  };

  const handleLaunchBigBass = () => {
    const bassGame =
      catalogGames.find(g => g.id === 'big-bass-splash') ||
      catalogGames.find(g => g.id === 'big-bass-bonanza') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(bassGame);
  };

  const handleLaunchStarlight = () => {
    const starlightGame =
      catalogGames.find(g => g.id === 'starlight-princess-1000') ||
      catalogGames.find(g => g.id === 'starlight-princess') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(starlightGame);
  };

  const handleLaunchHades = () => {
    const hadesGame =
      catalogGames.find(g => g.id === 'gates-of-hades-1000') ||
      catalogGames.find(g => g.id === 'gates-of-hades') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(hadesGame);
  };

  const handleLaunchFortuneTiger = () => {
    const tigerGame =
      catalogGames.find(g => g.id === 'fortune-tiger') ||
      catalogGames.find(g => g.id === 'fortune-tiger-deluxe') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(tigerGame);
  };

  const handleLaunchFortuneGems = () => {
    const gemsGame =
      catalogGames.find(g => g.id === 'fortune-gems-3') ||
      catalogGames.find(g => g.id === 'fortune-gems-2') ||
      catalogGames.find(g => g.id === 'babu22-fortune-gems-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(gemsGame);
  };

  const handleLaunchPlinko = () => {
    const plinkoGame =
      catalogGames.find(g => g.id === 'plinko-spribe') ||
      catalogGames.find(g => g.id === 'babu22-plinko-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(plinkoGame);
  };

  const handleLaunchDice = () => {
    const diceGame =
      catalogGames.find(g => g.id === 'dice-spribe-vip') ||
      catalogGames.find(g => g.id === 'babu22-dice-3d-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(diceGame);
  };

  const handleLaunchRodeo = () => {
    const rodeoGame =
      catalogGames.find(g => g.id === 'rodeo-crash-spribe') ||
      catalogGames.find(g => g.id === 'babu22-rodeo-crash-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(rodeoGame);
  };

  const handleLaunchGunsmith = () => {
    const gunsmithGame =
      catalogGames.find(g => g.id === 'gunsmith-armory-spribe') ||
      catalogGames.find(g => g.id === 'babu22-gunsmith-specops-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(gunsmithGame);
  };

  const handleLaunchCowboyCrash = () => {
    const cowboyGame =
      catalogGames.find(g => g.id === 'cowboy-crash-spribe') ||
      catalogGames.find(g => g.id === 'babu22-cowboy-crash-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(cowboyGame);
  };

  const handleLaunchAnuket = () => {
    const anuketGame =
      catalogGames.find(g => g.id === 'crown-of-anuket-spribe') ||
      catalogGames.find(g => g.id === 'babu22-crown-of-anuket-vip') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(anuketGame);
  };

  const handleLaunchChargeBuffalo = () => {
    const buffaloGame =
      catalogGames.find(g => g.id === 'charge-buffalo-jili') ||
      catalogGames.find(g => g.playableType === 'charge_buffalo') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(buffaloGame);
  };

  const handleLaunchSuperAce = () => {
    const aceGame =
      catalogGames.find(g => g.id === 'super-ace-jili') ||
      catalogGames.find(g => g.playableType === 'super_ace') ||
      catalogGames[0] ||
      GAMES_CATALOG[0];
    launchGameWithBalanceGuard(aceGame);
  };

  const handleSlotShowcaseClick = (slot: SlotLaunchInfo) => {
    if (wallet.balance < 10) {
      showToast(`অপর্যাপ্ত ব্যালেন্স! "${slot.title}" গেমে প্রবেশ করতে প্রথমে ডিপোজিট করুন।`);
      sound.playCrash();
    } else {
      sound.playClick();
    }
    setSlotRouletteModalTarget({
      title: slot.title,
      image: slot.image,
      gameKind: 'slots',
      provider: slot.provider,
    });
  };

  const handleRouletteShowcaseClick = (tableName?: string, tableImage?: string) => {
    const title = tableName || 'লাইভ রুলেট';
    if (wallet.balance < 10) {
      showToast(`অপর্যাপ্ত ব্যালেন্স! "${title}" গেমে প্রবেশ করতে প্রথমে ডিপোজিট করুন।`);
      sound.playCrash();
    } else {
      sound.playClick();
    }
    setSlotRouletteModalTarget({
      title,
      image: tableImage || '/assets/aistudio/roulette_01_d86df310.png',
      gameKind: 'roulette',
      provider: 'Live Roulette',
    });
  };

  // Filtered games
  const filteredGames = useMemo(() => {
    return catalogGames.filter(game => {
      // Category match
      if (selectedCategory === 'popular' && game.badge !== 'HOT' && game.badge !== 'POPULAR') {
        return false;
      }
      if (selectedCategory !== 'all' && selectedCategory !== 'popular' && game.category !== selectedCategory) {
        return false;
      }
      // Provider match
      if (selectedProvider !== 'All' && game.provider !== selectedProvider) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchBn = game.titleBn.toLowerCase().includes(query);
        const matchEn = game.titleEn.toLowerCase().includes(query);
        const matchProv = game.provider.toLowerCase().includes(query);
        if (!matchBn && !matchEn && !matchProv) return false;
      }
      return true;
    });
  }, [catalogGames, selectedCategory, selectedProvider, searchQuery]);

  const activeUserName =
    firebaseUser?.displayName?.trim() ||
    firebaseUser?.email?.split('@')[0]?.trim() ||
    wallet.username ||
    'খেলোয়াড়_২২';

  const userReferralCode = useMemo(
    () =>
      getOrGenerateUserReferralCode({
        uid: firebaseUser?.uid,
        displayName: firebaseUser?.displayName,
        email: firebaseUser?.email,
        username: wallet.username,
      }),
    [firebaseUser?.uid, firebaseUser?.displayName, firebaseUser?.email, wallet.username]
  );

  const disabledSectionIds = useMemo(
    () => appSections.filter(sec => !sec.isActive).map(sec => sec.id),
    [appSections]
  );

  const isSectionEnabled = (sectionId: string) => !disabledSectionIds.includes(sectionId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fffdf7] via-[#f5f7ff] to-[#fff3f7] dark:from-[#06070c] dark:via-[#0b0d15] dark:to-[#110c05] text-slate-900 dark:text-amber-50 flex flex-col selection:bg-amber-500 selection:text-black transition-colors duration-200">
      {/* VIP Tier Upgrade Congratulatory Toast Notification */}
      {vipUpgradeInfo && (
        <VipUpgradeToast
          newTier={vipUpgradeInfo.newTier}
          points={vipUpgradeInfo.points}
          prevTier={vipUpgradeInfo.prevTier}
          username={wallet.username}
          onClose={() => setVipUpgradeInfo(null)}
          onOpenProfile={() => {
            setVipUpgradeInfo(null);
            setIsProfileOpen(true);
          }}
        />
      )}

      {/* Standard Activity Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-xl shadow-amber-500/30 flex items-center gap-2 animate-bounce max-w-[92vw]">
          <Sparkles className="w-4 h-4 fill-slate-950" />
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-slate-950/70 hover:text-slate-950">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Standalone Email-Only Deposit Confirmation Page (reachable only via email link) */}
      {emailReviewParams !== null && !activeGame ? (
        <Suspense fallback={<GameArenaLoader title="রিভিউ প্যানেল লোড হচ্ছে..." />}>
          <AdminReviewPage
            reviewParams={emailReviewParams}
            firebaseUser={firebaseUser}
            onSignInWithGoogle={handleSignInWithGoogle}
            onSignOutGoogle={handleSignOutGoogle}
            onStatusChanged={(msg) => {
              showToast(msg);
              fetchMe();
            }}
          />
        </Suspense>
      ) : isAdminPanelRoute && !activeGame ? (
        <Suspense fallback={<GameArenaLoader title="অ্যাডমিন প্যানেল লোড হচ্ছে..." />}>
          <AdminPanelPage
            firebaseUser={firebaseUser}
            onSignInWithGoogle={handleSignInWithGoogle}
            onSignOutGoogle={handleSignOutGoogle}
            onProductsChanged={fetchCatalogProducts}
            onCatalogConfigChanged={fetchCatalogConfig}
            onSettingsChanged={(next) => setAppSettings(next)}
            onBackToStorefront={() => {
              try {
                window.history.pushState({}, '', '/');
              } catch {
                // Ignore history errors
              }
              setIsAdminPanelRoute(false);
              fetchCatalogProducts();
              fetchCatalogConfig();
            }}
          />
        </Suspense>
      ) : activeGame ? (
        <div
          data-keep-dark="true"
          className="fixed inset-0 z-50 bg-[#090d16] text-gray-100 flex flex-col overflow-y-auto overscroll-y-contain animate-lobby-enter"
        >
          <Suspense
            fallback={
              <GameArenaLoader
                title={`${activeGame.titleEn} লোড হচ্ছে...`}
                onCancel={() => setActiveGame(null)}
              />
            }
          >
          {activeGame.playableType === 'aviator' && (
            <AviatorGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'slots' && (
            <SlotMachineGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => {
                if (wallet.balance < (activeGame.minBet || 10)) {
                  setDepositNotice(
                    `অপর্যাপ্ত টাকা (Insufficient Balance) — "${activeGame.titleEn}" গেমটি স্পিন করতে আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই! অনুগ্রহ করে ডিপোজিট করুন।`
                  );
                }
                setIsDepositOpen(true);
              }}
            />
          )}

          {activeGame.playableType === 'roulette' && (
            <RouletteGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'mines' && (
            <MinesGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'dice' && (
            <DiceGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'baccarat' && (
            <BaccaratGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {(activeGame.playableType === 'interactive_live' ||
            activeGame.playableType === 'game_show' ||
            activeGame.playableType === 'sicbo') && (
            <LiveInteractiveTable
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'babu22' && (
            <Babu22Game
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'under7' && (
            <Under7Game
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'olympus' && (
            <GatesOfOlympusGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'big_bass' && (
            <BigBassBonanzaGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'starlight' && (
            <StarlightPrincessGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'hades' && (
            <GatesOfHadesGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'fortune_tiger' && (
            <FortuneTigerGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'fortune_gems_3' && (
            <FortuneGems3Game
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'plinko' && (
            <PlinkoGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'rodeo' && (
            <RodeoCrashGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'gunsmith' && (
            <GunsmithGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'cowboy_crash' && (
            <CowboyCrashGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'crown_of_anuket' && (
            <CrownOfAnuketGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'boom_chest' && (
            <BoomChestGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'cow_crash' && (
            <CowCrashGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'drifty' && (
            <DriftyGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'elevator' && (
            <ElevatorGame
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'charge_buffalo' && (
            <ChargeBuffaloGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}

          {activeGame.playableType === 'super_ace' && (
            <SuperAceGame
              game={activeGame}
              balance={wallet.balance}
              onUpdateBalance={handleUpdateBalance}
              onClose={() => setActiveGame(null)}
              onOpenDeposit={() => setIsDepositOpen(true)}
            />
          )}
          </Suspense>
        </div>
      ) : (
        /* Main Casino Portal View */
        <>
          {/* Top Login Toll Bar */}
          <LoginToolbar
            isLoggedIn={isLoggedIn}
            wallet={wallet}
            onRefreshBalance={() => fetchMe()}
            onOpenLogin={() => {
              setAuthModalTab('login');
              setIsAuthModalOpen(true);
            }}
            onOpenRegister={() => {
              setAuthModalTab('register');
              setIsAuthModalOpen(true);
            }}
            onOpenForgotPassword={() => {
              setAuthModalTab('forgot');
              setIsAuthModalOpen(true);
            }}
            onDirectLogin={handleDirectLogin}
            onLogout={handleLogout}
            onOpenDeposit={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsDepositOpen(true);
              }
            }}
            onOpenWithdraw={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsWithdrawOpen(true);
              }
            }}
            onOpenProfile={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsProfileOpen(true);
              }
            }}
            onOpenSupport={() => setIsSupportModalOpen(true)}
            onOpenNotifications={() => {
              setUnreadNotificationsCount(0);
              setIsNotificationModalOpen(true);
            }}
            unreadNotificationsCount={unreadNotificationsCount}
            onShowToast={showToast}
            headerConfig={appFeatures.headerFooter}
            supportActive={isSectionEnabled('support_chat') && appFeatures.extras.supportActive !== false}
            notificationsActive={appFeatures.extras.notificationsActive !== false}
          />

          <Navbar
            wallet={wallet}
            activeNav={selectedCategory}
            onSelectNav={nav => setSelectedCategory(nav as GameCategory)}
            categories={appCategories}
            disabledSections={disabledSectionIds}
            headerConfig={appFeatures.headerFooter}
            onOpenDeposit={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsDepositOpen(true);
              }
            }}
            onOpenProfile={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsProfileOpen(true);
              }
            }}
            onOpenDailySpin={() => setIsDailySpinOpen(true)}
            onOpenReferralBox={() => setIsReferralOpen(true)}
            isLoggedIn={isLoggedIn}
            onOpenLogin={() => {
              setAuthModalTab('login');
              setIsAuthModalOpen(true);
            }}
            onOpenRegister={() => {
              setAuthModalTab('register');
              setIsAuthModalOpen(true);
            }}
          />

          <main className="flex-1 max-w-7xl mx-auto w-full px-2.5 sm:px-6 lg:px-8 pb-4 sm:pb-0">
            {/* 0.50-inch Horizontal Running Jackpot & 500% First Deposit Bonus Ticker */}
            {isSectionEnabled('top_ticker') && appFeatures.topTicker.isActive && (
              <TopVerticalPromoTicker
                config={appFeatures.topTicker}
                onAction={handleStripAction}
                onOpenDeposit={() => setIsDepositOpen(true)}
              />
            )}

            {/* 2-inch Horizontal Dynamic Jackpot & 777 Image Strip above Free Spin */}
            {isSectionEnabled('dynamic_strip') && appFeatures.dynamicStrip.isActive && (
              <TopDynamicBannerStrip
                config={appFeatures.dynamicStrip}
                onCardAction={handleStripAction}
                onOpenDeposit={() => setIsDepositOpen(true)}
              />
            )}

            {/* 1-inch 2-Row Horizontal Jackpot Win List (5 Random Lucky Winners + Side Photos) above Free Lucky Spin */}
            {isSectionEnabled('top_win_strip') && appFeatures.topWinStrip.isActive && (
              <TopJackpotWinStrip
                config={appFeatures.topWinStrip}
                onWinnerClick={() => setIsDepositOpen(true)}
              />
            )}

            {/* 3-inch Horizontal Rotating Circle Jackpot Spin (Min Deposit Required) */}
            {isSectionEnabled('jackpot_spin') && appFeatures.jackpotSpin.isActive && (
              <JackpotSpinTopSection
                onOpenJackpotSpin={handleOpenJackpotSpin}
                hasMinDeposit={hasMinJackpotDeposit}
                currentBalance={wallet.balance}
                minDepositRequired={minJackpotReq}
                remainingMs={jackpotSpinRemainingMs}
                config={appFeatures.jackpotSpin}
              />
            )}

            {/* Top Daily Spin Section */}
            {isSectionEnabled('daily_spin') && appFeatures.dailySpin.isActive && (
              <DailySpinTopSection
                onOpenDailySpin={() => setIsDailySpinOpen(true)}
                remainingMs={dailySpinRemainingMs}
                config={appFeatures.dailySpin}
              />
            )}

            {/* Top Looping Promotional & Story Banners (200% Bonus, Fast Transfer, 10000x, JILI 128% Stories) */}
            {isSectionEnabled('promo_carousel') && appFeatures.banners.promoActive && (
              <TopPromoCarousel
                onOpenDeposit={() => setIsDepositOpen(true)}
                onLaunchAviator={handleLaunchAviator}
                onOpenDailySpin={() => setIsDailySpinOpen(true)}
                onOpenReferral={() => setIsReferralOpen(true)}
                slides={appFeatures.banners.promoSlides}
              />
            )}

            {/* Compact Referral Bonus Box — Up to 50% Commission per Referral Deposit */}
            {isSectionEnabled('referral_box') && appFeatures.referral.isActive && (
              <ReferralBoxSection
                referralCode={userReferralCode}
                userName={activeUserName}
                referralCount={0}
                commissionEarned={0}
                onOpenReferralModal={() => setIsReferralOpen(true)}
                onCopied={showToast}
                config={appFeatures.referral}
              />
            )}

            {/* Promotional Banner Carousel */}
            {isSectionEnabled('hero_banner') && appFeatures.banners.heroActive && (
              <HeroBanner
                onOpenDeposit={() => setIsDepositOpen(true)}
                onLaunchAviator={handleLaunchAviator}
                onOpenDailySpin={() => setIsDailySpinOpen(true)}
                onOpenReferral={() => setIsReferralOpen(true)}
                onLaunchBabu22={handleLaunchBabu22}
                onLaunchUnder7={handleLaunchUnder7}
                onLaunchOlympus={handleLaunchOlympus}
                onLaunchBigBass={handleLaunchBigBass}
                onLaunchStarlight={handleLaunchStarlight}
                onLaunchHades={handleLaunchHades}
                onLaunchFortuneTiger={handleLaunchFortuneTiger}
                onLaunchFortuneGems={handleLaunchFortuneGems}
                onLaunchPlinko={handleLaunchPlinko}
                onLaunchDice={handleLaunchDice}
                onLaunchRodeo={handleLaunchRodeo}
                onLaunchGunsmith={handleLaunchGunsmith}
                onLaunchCowboyCrash={handleLaunchCowboyCrash}
                onLaunchAnuket={handleLaunchAnuket}
                onLaunchChargeBuffalo={handleLaunchChargeBuffalo}
                onLaunchSuperAce={handleLaunchSuperAce}
                slides={appFeatures.banners.heroSlides}
                backgroundImage={appFeatures.banners.heroBackgroundImage}
              />
            )}

            {/* Live Jackpot Ticker Bar */}
            {isSectionEnabled('grand_jackpot_ticker') && appFeatures.jackpot.tickerActive && (
              <div className="my-3 sm:my-4 py-2 px-3 sm:py-2.5 sm:px-4 bg-gradient-to-r from-amber-50 via-white to-amber-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-amber-950/40 border border-amber-300 dark:border-amber-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 shadow-sm dark:shadow-lg">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{appFeatures.jackpot.tickerLeftLabel}</span>
                  </span>
                  <span className="font-mono font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-wider tabular-nums">
                    {appFeatures.jackpot.grandJackpotAmountText}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-gray-400">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {appFeatures.jackpot.tickerRightPrimary}
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>{appFeatures.jackpot.tickerRightSecondary}</span>
                </div>
              </div>
            )}

            {/* Medium-Sized Jackpot Winners Top 50 List */}
            {isSectionEnabled('jackpot_winners') && appFeatures.jackpot.winnersActive && (
              <JackpotWinnersSection config={appFeatures.jackpot} />
            )}

            {/* Category & Provider Filters */}
            <CategoryFilter
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedProvider={selectedProvider}
              onSelectProvider={setSelectedProvider}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalGamesCount={filteredGames.length}
              categories={appCategories}
            />

            {/* Uploaded Slot Photos & Slot Option Showcase on First Page */}
            {isSectionEnabled('slot_showcase') &&
              appFeatures.slotShowcase.isActive &&
              (selectedCategory === 'all' || selectedCategory === 'popular' || selectedCategory === 'slots') &&
              !searchQuery.trim() && (
                <SlotShowcaseSection
                  onSelectSlotAction={handleSlotShowcaseClick}
                  config={appFeatures.slotShowcase}
                />
              )}

            {/* Uploaded Roulette Photos & Roulette Options Showcase */}
            {isSectionEnabled('roulette_showcase') &&
              appFeatures.rouletteShowcase.isActive &&
              (selectedCategory === 'all' ||
                selectedCategory === 'popular' ||
                selectedCategory === 'live' ||
                selectedCategory === 'roulette') &&
              !searchQuery.trim() && (
                <RouletteShowcaseSection
                  onSelectRouletteAction={handleRouletteShowcaseClick}
                  config={appFeatures.rouletteShowcase}
                />
              )}

            {isSectionEnabled('games_catalog') && appFeatures.headerFooter.gamesSectionActive && (
              <>
                {/* Section Header */}
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1 h-5 rounded-full bg-gradient-to-b from-amber-400 to-yellow-500 shrink-0" aria-hidden="true" />
                    <h2 className="font-['Outfit'] text-sm sm:text-base font-extrabold text-slate-900 dark:text-amber-50 flex items-center gap-2 truncate">
                      <span className="truncate">
                        {appFeatures.headerFooter.gamesSectionTitle || 'Babu22 লাইভ ক্যাসিনো ও আর্কেড গেমস'}
                      </span>
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-mono font-bold shrink-0 tabular-nums">
                        · {filteredGames.length}+ গেম
                      </span>
                    </h2>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-amber-200/70 hidden sm:block font-medium shrink-0">
                    {appFeatures.headerFooter.gamesSectionSubtitle || 'রিয়েল-টাইম ডিলার ও সরাসরি প্লেয়ার টেবিলে যুক্ত হোন'}
                  </div>
                </div>

                {/* Featured Games Grid (8 Columns on wide desktop matching 20bets.asia layout) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5 sm:gap-3">
                  {filteredGames.map((game, idx) => (
                    <GameCard
                      key={game.id}
                      index={idx}
                      game={game}
                      onSelectGame={launchGameWithBalanceGuard}
                    />
                  ))}
                </div>

                {filteredGames.length === 0 && (
                  <div className="text-center py-16 bg-white/90 dark:bg-gradient-to-b dark:from-[#120e06] dark:to-[#0a0c12] rounded-3xl border border-amber-200/80 dark:border-amber-500/35 my-6 shadow-sm dark:shadow-[0_10px_30px_rgba(245,158,11,0.1)]">
                    <p className="text-slate-600 dark:text-amber-200/80 text-sm font-medium">কোনো গেম খুঁজে পাওয়া যায়নি!</p>
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedProvider('All');
                        setSearchQuery('');
                      }}
                      className="mt-3 min-h-[44px] px-5 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs font-extrabold rounded-xl shadow-sm shadow-amber-500/25 cursor-pointer transition-colors"
                    >
                      সব গেম দেখুন
                    </button>
                  </div>
                )}
              </>
            )}

          </main>

          {isSectionEnabled('footer_section') && appFeatures.headerFooter.footerActive && (
            <Footer
              copyrightText={appFeatures.extras.footerCopyrightText}
              config={appFeatures.headerFooter}
              onOpenSupport={() => setIsSupportModalOpen(true)}
            />
          )}

          {/* Mobile Bottom Navigation */}
          <MobileBottomNav
            activeTab={selectedCategory}
            onSelectTab={tab => setSelectedCategory(tab as GameCategory)}
            onOpenDeposit={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsDepositOpen(true);
              }
            }}
            onOpenProfile={() => {
              if (!isLoggedIn) {
                setAuthModalTab('login');
                setIsAuthModalOpen(true);
              } else {
                setIsProfileOpen(true);
              }
            }}
            onOpenJackpotSpin={handleOpenJackpotSpin}
            config={appFeatures.headerFooter}
            wheelImage={appFeatures.jackpotSpin.wheelImage}
          />
        </>
      )}

      {/* All Slots & Roulette Status Modal (<10 Insufficient Balance / >=10 Loading -> Server Maintenance) */}
      <SlotRouletteStatusModal
        target={slotRouletteModalTarget}
        balance={wallet.balance}
        onClose={() => setSlotRouletteModalTarget(null)}
        onOpenDeposit={(insufficientMsg) => {
          setSlotRouletteModalTarget(null);
          setDepositNotice(insufficientMsg);
          setIsDepositOpen(true);
        }}
      />

      {/* Modals */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => {
          setIsDepositOpen(false);
          setDepositNotice(null);
        }}
        firebaseUser={firebaseUser}
        playerUid={playerUid}
        username={wallet.username}
        myDeposits={myDeposits}
        onDepositSubmitted={handleDepositSubmitted}
        usedTrxIds={usedTrxIds}
        appSettings={appSettings}
        insufficientFundsMsg={depositNotice}
      />
      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        balance={wallet.balance}
        firebaseUser={firebaseUser}
        playerUid={playerUid}
        username={wallet.username}
        onWithdrawSuccess={handleWithdrawSuccess}
        appSettings={appSettings}
      />
      <DailySpinModal
        isOpen={isDailySpinOpen}
        onClose={() => setIsDailySpinOpen(false)}
        onRewardWon={handleRewardWon}
        remainingMs={dailySpinRemainingMs}
        onSpinStart={handleDailySpinStart}
        config={appFeatures.dailySpin}
      />
      <JackpotSpinModal
        isOpen={isJackpotSpinOpen}
        onClose={() => setIsJackpotSpinOpen(false)}
        hasMinDeposit={hasMinJackpotDeposit}
        minDepositRequired={minJackpotReq}
        currentBalance={wallet.balance}
        remainingMs={jackpotSpinRemainingMs}
        onSpinStart={handleJackpotSpinStart}
        onRewardWon={handleJackpotSpinRewardWon}
        config={appFeatures.jackpotSpin}
        onRequestDeposit={() => {
          setIsJackpotSpinOpen(false);
          setDepositNotice(
            `জ্যাকপট স্পিন খেলতে আপনার অ্যাকাউন্টে সর্বনিম্ন ৳${minJackpotReq} ডিপোজিট থাকতে হবে।`
          );
          setIsDepositOpen(true);
        }}
      />
      <ReferralBoxModal
        isOpen={isReferralOpen}
        onClose={() => setIsReferralOpen(false)}
        referralCode={userReferralCode}
        userName={activeUserName}
        referralCount={0}
        commissionEarned={0}
        onCopied={showToast}
        config={appFeatures.referral}
      />
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        wallet={wallet}
        transactions={transactions}
        myDeposits={myDeposits}
        onOpenDeposit={() => setIsDepositOpen(true)}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
        onAddVipPoints={pts => awardVipPoints(pts, 'ম্যানুয়াল বোনাস পয়েন্ট')}
        onLogout={handleLogout}
        vipConfig={appFeatures.vip}
      />

      {/* Login & Registration Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authModalTab}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />

      {/* 24/7 Live Customer Support Modal */}
      {isSectionEnabled('support_chat') && appFeatures.extras.supportActive !== false && (
        <LiveSupportModal
          isOpen={isSupportModalOpen}
          onClose={() => setIsSupportModalOpen(false)}
          username={wallet.username}
          onOpenDeposit={() => setIsDepositOpen(true)}
          minDeposit={appSettings.minDeposit}
          minWithdrawal={appSettings.minWithdrawal}
          config={appFeatures.extras}
        />
      )}

      {/* Notifications & System Announcements Modal */}
      {appFeatures.extras.notificationsActive !== false && (
        <NotificationModal
          isOpen={isNotificationModalOpen}
          onClose={() => setIsNotificationModalOpen(false)}
          onOpenDeposit={() => setIsDepositOpen(true)}
          onLaunchFortuneTiger={handleLaunchFortuneTiger}
          onLaunchFortuneGems={handleLaunchFortuneGems}
          onLaunchPlinko={handleLaunchPlinko}
          onOpenDailySpin={() => setIsDailySpinOpen(true)}
          config={appFeatures.extras}
        />
      )}

      {/* Network Offline Notification */}
      <OfflineIndicator />
    </div>
  );
}
