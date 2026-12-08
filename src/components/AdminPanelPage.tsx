import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Bomb,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  Dice5,
  Disc,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  FolderKanban,
  Grid,
  Headphones,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Lock,
  LogOut,
  Megaphone,
  Package,
  Plane,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Trash2,
  Trophy,
  Upload,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type { FirebaseUser } from '../firebase';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_APP_FEATURES_CONFIG } from '../data/featureDefaults';
import { ReferralFeatureEditor } from './admin/ReferralFeatureEditor';
import { DailySpinFeatureEditor } from './admin/DailySpinFeatureEditor';
import { ShowcaseFeatureEditor } from './admin/ShowcaseFeatureEditor';
import { BannersFeatureEditor } from './admin/BannersFeatureEditor';
import { TopStripsFeatureEditor } from './admin/TopStripsFeatureEditor';
import { JackpotSpinFeatureEditor } from './admin/JackpotSpinFeatureEditor';
import { VipFeatureEditor } from './admin/VipFeatureEditor';
import {
  JackpotPoolFeatureEditor,
  NotificationsBonusEditor,
  SupportFeatureEditor,
} from './admin/EngagementFeatureEditor';
import { HeaderFooterFeatureEditor } from './admin/HeaderFooterFeatureEditor';
import { PlayersAdminTab, type AdminUserRecord } from './admin/PlayersAdminTab';
import type {
  AppCategoryItem,
  AppFeatureKey,
  AppFeaturesConfig,
  AppSectionConfig,
  AppSettingsRecord,
  GameCategory,
  GameItem,
  GameProvider,
  PostgresDepositRecord,
  PostgresWithdrawalRecord,
} from '../types';

interface AdminProductRecord {
  id: number;
  slug: string;
  titleBn: string;
  titleEn: string;
  category: GameCategory;
  provider: GameProvider;
  image: string;
  badge: GameItem['badge'] | null;
  rtp: string;
  playableType: GameItem['playableType'];
  isLive: boolean;
  minBet: number;
  maxMultiplier: string;
  studioName: string | null;
  dealerName: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface AdminPanelPageProps {
  firebaseUser: FirebaseUser | null;
  onSignInWithGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onProductsChanged?: () => void;
  onCatalogConfigChanged?: () => void;
  onSettingsChanged?: (settings: AppSettingsRecord) => void;
  onBackToStorefront: () => void;
}

type AdminSectionTab =
  | 'payments'
  | 'players'
  | 'settings'
  | 'feature_top_ticker'
  | 'feature_dynamic_strip'
  | 'feature_top_win_strip'
  | 'feature_jackpot_spin'
  | 'feature_daily_spin'
  | 'feature_banners'
  | 'feature_referral'
  | 'feature_jackpot'
  | 'feature_slots'
  | 'feature_casino'
  | 'feature_vip'
  | 'feature_notifications'
  | 'feature_support'
  | 'feature_header_footer'
  | 'categories'
  | 'products';
type PaymentSubTab = 'deposits' | 'withdrawals';

const AdminThemeToggleBtn: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
      aria-label={isDark ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
    >
      {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
      <span className="hidden sm:inline">{isDark ? 'লাইট' : 'ডার্ক'}</span>
    </button>
  );
};

const ICON_OPTIONS = [
  { value: 'Grid', label: 'গ্রিড (Default)' },
  { value: 'Flame', label: 'আগুন / জনপ্রিয় (Flame)' },
  { value: 'Radio', label: 'লাইভ (Radio)' },
  { value: 'Sparkles', label: 'শো / স্পেশাল (Sparkles)' },
  { value: 'Layers', label: 'কার্ড / ব্যাকারাত (Layers)' },
  { value: 'Disc', label: 'রুলেট চাকা (Disc)' },
  { value: 'Dice5', label: 'ডাইস (Dice)' },
  { value: 'Plane', label: 'ক্র্যাশ / প্লেন (Plane)' },
  { value: 'Coins', label: 'স্লটস / কয়েন (Coins)' },
  { value: 'Bomb', label: 'মাইনস (Bomb)' },
];

const PROVIDER_OPTIONS: GameProvider[] = [
  'Babu22',
  'Spribe',
  'Pragmatic Play',
  'JILI',
  'PG Soft',
  'Evolution',
  'Playtech',
  'FastSpin',
  'JDB',
  'Hacksaw Gaming',
  'NetEnt',
  "Play'n GO",
  'Aura Gaming',
  'Royal Gaming',
  'Sexy Gaming',
];

const ENGINE_OPTIONS: Array<{ value: GameItem['playableType']; label: string }> = [
  { value: 'slots', label: 'Standard Slot Machine' },
  { value: 'aviator', label: 'Aviator Crash' },
  { value: 'plinko', label: 'Plinko Board' },
  { value: 'mines', label: 'Mines Grid' },
  { value: 'dice', label: 'Dice Roll' },
  { value: 'roulette', label: 'Roulette Wheel' },
  { value: 'baccarat', label: 'Baccarat Table' },
  { value: 'interactive_live', label: 'Live Dealer Table' },
  { value: 'game_show', label: 'Live Game Show' },
  { value: 'sicbo', label: 'Sic Bo / Dice Table' },
  { value: 'olympus', label: 'Gates of Olympus' },
  { value: 'starlight', label: 'Starlight Princess' },
  { value: 'hades', label: 'Gates of Hades' },
  { value: 'fortune_tiger', label: 'Fortune Tiger' },
  { value: 'fortune_gems_3', label: 'Fortune Gems 3' },
  { value: 'big_bass', label: 'Big Bass Bonanza' },
  { value: 'super_ace', label: 'Super Ace' },
  { value: 'charge_buffalo', label: 'Charge Buffalo' },
  { value: 'babu22', label: 'Babu22 Exclusive' },
  { value: 'under7', label: 'Under 7 / Over 7' },
  { value: 'rodeo', label: 'Rodeo Crash' },
  { value: 'cowboy_crash', label: 'Cowboy Crash' },
  { value: 'cow_crash', label: 'Cow Crash' },
  { value: 'boom_chest', label: 'Boom Chest' },
  { value: 'gunsmith', label: 'Gunsmith Armory' },
  { value: 'crown_of_anuket', label: 'Crown of Anuket' },
  { value: 'drifty', label: 'Drifty Racing' },
  { value: 'elevator', label: 'Elevator Crash' },
];

const BADGE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'কোনো ব্যাজ নেই' },
  { value: 'HOT', label: 'HOT' },
  { value: 'NEW', label: 'NEW' },
  { value: 'JACKPOT', label: 'JACKPOT' },
  { value: 'POPULAR', label: 'POPULAR' },
  { value: 'LIVE', label: 'LIVE' },
];

interface ProductFormState {
  id?: number;
  titleBn: string;
  titleEn: string;
  category: GameCategory;
  provider: GameProvider;
  image: string;
  badge: string;
  rtp: string;
  playableType: GameItem['playableType'];
  minBet: string;
  maxMultiplier: string;
  isLive: boolean;
  isActive: boolean;
  sortOrder: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  titleBn: '',
  titleEn: '',
  category: 'slots',
  provider: 'Babu22',
  image:
    'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?auto=format&fit=crop&w=600&q=80',
  badge: 'NEW',
  rtp: '97.2%',
  playableType: 'slots',
  minBet: '10',
  maxMultiplier: '5,000x',
  isLive: false,
  isActive: true,
  sortOrder: '0',
};

function renderCategoryIcon(iconName: string, className = 'w-4 h-4') {
  switch (iconName) {
    case 'Flame':
      return <Flame className={`${className} text-rose-400`} />;
    case 'Plane':
      return <Plane className={`${className} text-sky-400`} />;
    case 'Coins':
      return <Coins className={`${className} text-amber-400`} />;
    case 'Radio':
      return <Radio className={`${className} text-emerald-400`} />;
    case 'Sparkles':
      return <Sparkles className={`${className} text-yellow-400`} />;
    case 'Layers':
      return <Layers className={`${className} text-blue-400`} />;
    case 'Disc':
      return <Disc className={`${className} text-red-400`} />;
    case 'Dice5':
      return <Dice5 className={`${className} text-purple-400`} />;
    case 'Bomb':
      return <Bomb className={`${className} text-orange-400`} />;
    default:
      return <Grid className={`${className} text-slate-400`} />;
  }
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  firebaseUser,
  onSignInWithGoogle,
  onSignOutGoogle,
  onProductsChanged,
  onCatalogConfigChanged,
  onSettingsChanged,
  onBackToStorefront,
}) => {
  // Auth state kept strictly in memory (never localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcodeConfigured, setPasscodeConfigured] = useState<boolean>(true);
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [passcodeConfirm, setPasscodeConfirm] = useState<string>('');
  const [showPasscode, setShowPasscode] = useState<boolean>(false);
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Navigation & feedback
  const [activeTab, setActiveTab] = useState<AdminSectionTab>('payments');
  const [paymentSubTab, setPaymentSubTab] = useState<PaymentSubTab>('deposits');
  const [bannerNotice, setBannerNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Categories & Sections data
  const [categories, setCategories] = useState<AppCategoryItem[]>([]);
  const [sections, setSections] = useState<AppSectionConfig[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState<boolean>(false);
  const [categoryForm, setCategoryForm] = useState<{
    editingId?: string;
    id: string;
    labelBn: string;
    iconName: string;
  }>({
    id: '',
    labelBn: '',
    iconName: 'Grid',
  });
  const [categorySaving, setCategorySaving] = useState<boolean>(false);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<AppCategoryItem | null>(null);

  // Payments data
  const [deposits, setDeposits] = useState<PostgresDepositRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<PostgresWithdrawalRecord[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState<boolean>(false);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [paymentSearch, setPaymentSearch] = useState<string>('');
  const [processingRequestCode, setProcessingRequestCode] = useState<string | null>(null);
  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState<string | null>(null);

  // Rejection confirmation dialog
  const [rejectModalTarget, setRejectModalTarget] = useState<{
    type: 'deposit' | 'withdraw';
    requestCode: string;
    amount: number;
    username: string;
  } | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState<string>('');

  // Products data
  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(false);
  const [productSearch, setProductSearch] = useState<string>('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [productModalOpen, setProductModalOpen] = useState<boolean>(false);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [productSaving, setProductSaving] = useState<boolean>(false);
  const [imageUploading, setImageUploading] = useState<boolean>(false);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<AdminProductRecord | null>(null);

  // Settings data
  const [settingsForm, setSettingsForm] = useState<AppSettingsRecord>({
    bkashNumber: '01889-421782',
    nagadNumber: '01712-984321',
    rocketNumber: '01911-345678-9',
    upayNumber: '01622-778899',
    minDeposit: 200,
    maxDeposit: 50000,
    minWithdrawal: 500,
    maxWithdrawal: 25000,
    maintenanceMode: false,
    announcement: '',
  });
  const [settingsSaving, setSettingsSaving] = useState<boolean>(false);

  // Per-feature App Configuration state
  const [features, setFeatures] = useState<AppFeaturesConfig>(DEFAULT_APP_FEATURES_CONFIG);
  const [featuresLoading, setFeaturesLoading] = useState<boolean>(false);
  const [featureSaving, setFeatureSaving] = useState<boolean>(false);

  // Players / Users state
  const [players, setPlayers] = useState<AdminUserRecord[]>([]);
  const [playersLoading, setPlayersLoading] = useState<boolean>(false);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setBannerNotice({ type, text });
    window.setTimeout(() => {
      setBannerNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const getBearerHeader = useCallback(async (): Promise<string | null> => {
    if (sessionToken) return `Bearer ${sessionToken}`;
    if (firebaseUser) {
      const idToken = await firebaseUser.getIdToken();
      return `Bearer ${idToken}`;
    }
    return null;
  }, [sessionToken, firebaseUser]);

  // Verify auth status on load / firebaseUser change
  useEffect(() => {
    let active = true;
    const init = async () => {
      setAuthChecking(true);
      try {
        const statusRes = await fetch('/api/admin/panel/auth/status');
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (active) setPasscodeConfigured(Boolean(statusData.passcodeConfigured));
        }

        if (sessionToken) {
          const vRes = await fetch('/api/admin/panel/auth/verify', {
            headers: { Authorization: `Bearer ${sessionToken}` },
          });
          if (active && vRes.ok) {
            setIsAuthenticated(true);
            setAuthChecking(false);
            return;
          }
        }

        if (firebaseUser) {
          const idToken = await firebaseUser.getIdToken();
          const vRes = await fetch('/api/admin/panel/auth/verify', {
            headers: { Authorization: `Bearer ${idToken}` },
          });
          if (active && vRes.ok) {
            setIsAuthenticated(true);
            setAuthError(null);
            setAuthChecking(false);
            return;
          }
        }

        if (active) setIsAuthenticated(false);
      } catch {
        if (active) setIsAuthenticated(false);
      } finally {
        if (active) setAuthChecking(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [firebaseUser, sessionToken]);

  const fetchPayments = useCallback(async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setPaymentsLoading(true);
    try {
      const qs = new URLSearchParams();
      if (paymentStatusFilter && paymentStatusFilter !== 'all') qs.set('status', paymentStatusFilter);
      if (paymentSearch.trim()) qs.set('search', paymentSearch.trim());
      const res = await fetch(`/api/admin/panel/payments?${qs.toString()}`, {
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setIsAuthenticated(false);
          setSessionToken(null);
        }
        notify('error', data?.message || 'পেমেন্ট তালিকা লোড করা যায়নি।');
        return;
      }
      setDeposits(Array.isArray(data.deposits) ? data.deposits : []);
      setWithdrawals(Array.isArray(data.withdrawals) ? data.withdrawals : []);
      if (data.settings) setSettingsForm(data.settings);
    } catch {
      notify('error', 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।');
    } finally {
      setPaymentsLoading(false);
    }
  }, [getBearerHeader, paymentStatusFilter, paymentSearch, notify]);

  const fetchProducts = useCallback(async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setProductsLoading(true);
    try {
      const res = await fetch('/api/admin/panel/products', {
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'প্রডাক্ট তালিকা লোড করা যায়নি।');
        return;
      }
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch {
      notify('error', 'প্রডাক্ট তালিকা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setProductsLoading(false);
    }
  }, [getBearerHeader, notify]);

  const fetchCategoriesAndSections = useCallback(async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setCategoriesLoading(true);
    try {
      const res = await fetch('/api/admin/panel/categories', {
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ক্যাটাগরি তালিকা লোড করা যায়নি।');
        return;
      }
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.sections)) setSections(data.sections);
    } catch {
      notify('error', 'ক্যাটাগরি তালিকা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setCategoriesLoading(false);
    }
  }, [getBearerHeader, notify]);

  const fetchFeatures = useCallback(async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setFeaturesLoading(true);
    try {
      const res = await fetch('/api/admin/panel/features', {
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ফিচার কনফিগারেশন লোড করা যায়নি।');
        return;
      }
      if (data.features) setFeatures(data.features);
    } catch {
      notify('error', 'ফিচার কনফিগারেশন লোড করতে সমস্যা হয়েছে।');
    } finally {
      setFeaturesLoading(false);
    }
  }, [getBearerHeader, notify]);

  const fetchPlayers = useCallback(async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setPlayersLoading(true);
    try {
      const res = await fetch('/api/admin/panel/users', {
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'প্লেয়ার তালিকা লোড করা যায়নি।');
        return;
      }
      setPlayers(Array.isArray(data.users) ? data.users : []);
    } catch {
      notify('error', 'প্লেয়ার তালিকা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setPlayersLoading(false);
    }
  }, [getBearerHeader, notify]);

  const handleAdjustPlayer = useCallback(
    async (
      uid: string,
      payload: { deltaAmount: number; vipPointsDelta: number; reason: string }
    ): Promise<boolean> => {
      const authHdr = await getBearerHeader();
      if (!authHdr) return false;
      try {
        const res = await fetch(`/api/admin/panel/users/${encodeURIComponent(uid)}/adjust`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHdr,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          notify('error', data?.message || 'প্লেয়ার ব্যালেন্স আপডেট ব্যর্থ হয়েছে।');
          return false;
        }
        if (data.user) {
          setPlayers(prev => prev.map(u => (u.uid === uid ? { ...u, ...data.user } : u)));
        } else {
          fetchPlayers();
        }
        notify('success', data.message || 'প্লেয়ার ব্যালেন্স ও VIP পয়েন্ট আপডেট হয়েছে।');
        return true;
      } catch {
        notify('error', 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।');
        return false;
      }
    },
    [getBearerHeader, notify, fetchPlayers]
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchPayments();
    fetchProducts();
    fetchCategoriesAndSections();
    fetchFeatures();
    fetchPlayers();
  }, [
    isAuthenticated,
    fetchPayments,
    fetchProducts,
    fetchCategoriesAndSections,
    fetchFeatures,
    fetchPlayers,
  ]);

  const uploadFeatureImage = useCallback(
    async (file: File): Promise<string | null> => {
      if (file.size > 4.5 * 1024 * 1024) {
        notify('error', 'ছবির সাইজ অবশ্যই ৪.৫ মেগাবাইটের কম হতে হবে।');
        return null;
      }
      const authHdr = await getBearerHeader();
      if (!authHdr) return null;
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/admin/panel/upload-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHdr,
          },
          body: JSON.stringify({ dataUrl }),
        });
        const data = await res.json();
        if (!res.ok || !data.imageUrl) {
          notify('error', data?.message || 'ছবি আপলোড ব্যর্থ হয়েছে।');
          return null;
        }
        notify('success', 'ছবি সফলভাবে আপলোড হয়েছে।');
        return String(data.imageUrl);
      } catch {
        notify('error', 'ছবি আপলোড করতে সমস্যা হয়েছে।');
        return null;
      }
    },
    [getBearerHeader, notify]
  );

  const handleSaveFeature = useCallback(
    async <K extends AppFeatureKey>(featureKey: K, nextValue: AppFeaturesConfig[K]) => {
      const authHdr = await getBearerHeader();
      if (!authHdr) return;
      setFeatureSaving(true);
      try {
        const res = await fetch(`/api/admin/panel/features/${encodeURIComponent(featureKey)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHdr,
          },
          body: JSON.stringify(nextValue),
        });
        const data = await res.json();
        if (!res.ok) {
          notify('error', data?.message || 'ফিচার সেটিংস সেভ করা যায়নি।');
          return;
        }
        if (data.features) setFeatures(data.features);
        if (Array.isArray(data.sections)) setSections(data.sections);
        notify('success', data.message || 'ফিচার সেটিংস সেভ হয়েছে।');
        onCatalogConfigChanged?.();
      } catch {
        notify('error', 'ফিচার সেটিংস সেভ করতে সমস্যা হয়েছে।');
      } finally {
        setFeatureSaving(false);
      }
    },
    [getBearerHeader, notify, onCatalogConfigChanged]
  );

  const handleRestoreFeatureDefaults = useCallback(
    async (featureKey: AppFeatureKey) => {
      const authHdr = await getBearerHeader();
      if (!authHdr) return;
      setFeatureSaving(true);
      try {
        const res = await fetch(
          `/api/admin/panel/features/${encodeURIComponent(featureKey)}/restore-defaults`,
          {
            method: 'POST',
            headers: { Authorization: authHdr },
          }
        );
        const data = await res.json();
        if (!res.ok) {
          notify('error', data?.message || 'ডিফল্ট ফিচার রিস্টোর ব্যর্থ।');
          return;
        }
        if (data.features) setFeatures(data.features);
        if (Array.isArray(data.sections)) setSections(data.sections);
        notify('success', data.message || 'ডিফল্ট সেটিংস রিস্টোর হয়েছে।');
        onCatalogConfigChanged?.();
      } catch {
        notify('error', 'ডিফল্ট ফিচার রিস্টোর করতে সমস্যা হয়েছে।');
      } finally {
        setFeatureSaving(false);
      }
    },
    [getBearerHeader, notify, onCatalogConfigChanged]
  );

  // Passcode login or setup handler
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!passcodeConfigured) {
      if (passcodeInput.trim().length < 6) {
        setAuthError('নূন্যতম ৬ অক্ষরের পাসকোড দিন।');
        return;
      }
      if (passcodeInput.trim() !== passcodeConfirm.trim()) {
        setAuthError('দুটি পাসকোড মেলেনি! অনুগ্রহ করে আবার চেক করুন।');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = passcodeConfigured
        ? '/api/admin/panel/auth/login'
        : '/api/admin/panel/auth/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data?.message || 'লগইন ব্যর্থ হয়েছে।');
        return;
      }
      setPasscodeConfigured(true);
      setSessionToken(data.token);
      setIsAuthenticated(true);
      setPasscodeInput('');
      setPasscodeConfirm('');
    } catch {
      setAuthError('সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleAdminLogin = async () => {
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      await onSignInWithGoogle();
    } catch {
      setAuthError('Google সাইন-ইন বাতিল হয়েছে বা অনুমোদিত নয়।');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    setSessionToken(null);
    setIsAuthenticated(false);
    if (firebaseUser) {
      await onSignOutGoogle().catch(() => {});
    }
  };

  // Deposit / Withdrawal Decision handlers
  const handleDepositDecision = async (
    requestCode: string,
    action: 'approve' | 'reject',
    rejectionReason?: string
  ) => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setProcessingRequestCode(requestCode);
    try {
      const res = await fetch(`/api/admin/panel/deposits/${encodeURIComponent(requestCode)}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify({ action, rejectionReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ডিপোজিট আপডেট করতে সমস্যা হয়েছে।');
        return;
      }
      notify('success', data.message || 'ডিপোজিট সফলভাবে আপডেট হয়েছে।');
      setRejectModalTarget(null);
      setRejectReasonInput('');
      await fetchPayments();
    } catch {
      notify('error', 'নেটওয়ার্ক সমস্যার কারণে আপডেট ব্যর্থ হয়েছে।');
    } finally {
      setProcessingRequestCode(null);
    }
  };

  const handleWithdrawalDecision = async (
    requestCode: string,
    action: 'approve' | 'reject',
    rejectionReason?: string
  ) => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setProcessingRequestCode(requestCode);
    try {
      const res = await fetch(
        `/api/admin/panel/withdrawals/${encodeURIComponent(requestCode)}/decision`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHdr,
          },
          body: JSON.stringify({ action, rejectionReason }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'উইথড্রয়াল আপডেট করতে সমস্যা হয়েছে।');
        return;
      }
      notify('success', data.message || 'উইথড্রয়াল সফলভাবে আপডেট হয়েছে।');
      setRejectModalTarget(null);
      setRejectReasonInput('');
      await fetchPayments();
    } catch {
      notify('error', 'নেটওয়ার্ক সমস্যার কারণে আপডেট ব্যর্থ হয়েছে।');
    } finally {
      setProcessingRequestCode(null);
    }
  };

  // Category CRUD Handlers
  const openAddCategoryModal = () => {
    setCategoryForm({ id: '', labelBn: '', iconName: 'Grid' });
    setCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: AppCategoryItem) => {
    setCategoryForm({
      editingId: cat.id,
      id: cat.id,
      labelBn: cat.labelBn,
      iconName: cat.iconName || 'Grid',
    });
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setCategorySaving(true);
    try {
      const isEdit = Boolean(categoryForm.editingId);
      const url = isEdit
        ? `/api/admin/panel/categories/${encodeURIComponent(categoryForm.editingId!)}`
        : '/api/admin/panel/categories';
      const method = isEdit ? 'PATCH' : 'POST';
      const payload = isEdit
        ? { labelBn: categoryForm.labelBn.trim(), iconName: categoryForm.iconName }
        : {
            id: categoryForm.id.trim() || undefined,
            labelBn: categoryForm.labelBn.trim(),
            iconName: categoryForm.iconName,
          };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ক্যাটাগরি সেভ করা যায়নি।');
        return;
      }
      if (Array.isArray(data.categories)) setCategories(data.categories);
      notify('success', data.message || 'ক্যাটাগরি সেভ হয়েছে।');
      setCategoryModalOpen(false);
      if (!isEdit && data.category?.id) {
        setProductCategoryFilter(data.category.id);
        setActiveTab('products');
      }
      onCatalogConfigChanged?.();
      onProductsChanged?.();
    } catch {
      notify('error', 'ক্যাটাগরি সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setCategorySaving(false);
    }
  };

  const handleToggleCategoryActive = async (cat: AppCategoryItem) => {
    if (cat.id === 'all') return;
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch(`/api/admin/panel/categories/${encodeURIComponent(cat.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ক্যাটাগরি স্ট্যাটাস আপডেট হয়নি।');
        return;
      }
      if (Array.isArray(data.categories)) setCategories(data.categories);
      notify(
        'success',
        !cat.isActive
          ? `"${cat.labelBn}" ক্যাটাগরি সাইটে চালু করা হয়েছে।`
          : `"${cat.labelBn}" ক্যাটাগরি সাইট থেকে বাতিল / লুকানো হয়েছে।`
      );
      onCatalogConfigChanged?.();
      onProductsChanged?.();
    } catch {
      notify('error', 'ক্যাটাগরি আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch(
        `/api/admin/panel/categories/${encodeURIComponent(deleteCategoryTarget.id)}`,
        {
          method: 'DELETE',
          headers: { Authorization: authHdr },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ক্যাটাগরি বাতিল করা যায়নি।');
        return;
      }
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (productCategoryFilter === deleteCategoryTarget.id) {
        setProductCategoryFilter('all');
      }
      setDeleteCategoryTarget(null);
      notify('success', data.message || 'ক্যাটাগরি বাতিল হয়েছে।');
      onCatalogConfigChanged?.();
      onProductsChanged?.();
    } catch {
      notify('error', 'ক্যাটাগরি বাতিল করতে সমস্যা হয়েছে।');
    }
  };

  const handleRestoreDefaultCategories = async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch('/api/admin/panel/categories/restore-defaults', {
        method: 'POST',
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ডিফল্ট ক্যাটাগরি রিস্টোর করা যায়নি।');
        return;
      }
      if (Array.isArray(data.categories)) setCategories(data.categories);
      notify('success', data.message || 'ডিফল্ট ক্যাটাগরি রিস্টোর হয়েছে।');
      onCatalogConfigChanged?.();
      onProductsChanged?.();
    } catch {
      notify('error', 'ক্যাটাগরি রিস্টোর করতে সমস্যা হয়েছে।');
    }
  };

  const handleToggleSectionActive = async (sec: AppSectionConfig) => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch(`/api/admin/panel/sections/${encodeURIComponent(sec.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify({ isActive: !sec.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'সেকশন আপডেট করা যায়নি।');
        return;
      }
      if (Array.isArray(data.sections)) setSections(data.sections);
      if (data.features) setFeatures(data.features);
      notify('success', data.message || 'সেকশন আপডেট হয়েছে।');
      onCatalogConfigChanged?.();
    } catch {
      notify('error', 'সেকশন আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  // Product image upload
  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4.5 * 1024 * 1024) {
      notify('error', 'ছবির সাইজ অবশ্যই ৪.৫ মেগাবাইটের কম হতে হবে।');
      return;
    }

    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setImageUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/panel/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok || !data.imageUrl) {
        notify('error', data?.message || 'ছবি আপলোড ব্যর্থ হয়েছে।');
        return;
      }
      setProductForm((prev) => ({ ...prev, image: data.imageUrl }));
      notify('success', 'ছবি সফলভাবে আপলোড হয়েছে।');
    } catch {
      notify('error', 'ছবি আপলোড করতে সমস্যা হয়েছে।');
    } finally {
      setImageUploading(false);
    }
  };

  const openAddProductModal = (presetCategory?: string) => {
    const defaultCat =
      presetCategory && presetCategory !== 'all'
        ? presetCategory
        : productCategoryFilter !== 'all'
        ? productCategoryFilter
        : categories.find((c) => c.id !== 'all')?.id || 'slots';
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category: defaultCat,
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: AdminProductRecord) => {
    setProductForm({
      id: prod.id,
      titleBn: prod.titleBn,
      titleEn: prod.titleEn,
      category: prod.category,
      provider: prod.provider,
      image: prod.image,
      badge: prod.badge || '',
      rtp: prod.rtp || '97.0%',
      playableType: prod.playableType,
      minBet: String(prod.minBet || 10),
      maxMultiplier: prod.maxMultiplier || '5,000x',
      isLive: Boolean(prod.isLive),
      isActive: Boolean(prod.isActive),
      sortOrder: String(prod.sortOrder || 0),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const authHdr = await getBearerHeader();
    if (!authHdr) return;

    setProductSaving(true);
    try {
      const payload = {
        titleBn: productForm.titleBn.trim() || productForm.titleEn.trim(),
        titleEn: productForm.titleEn.trim() || productForm.titleBn.trim(),
        category: productForm.category,
        provider: productForm.provider,
        image: productForm.image.trim(),
        badge: productForm.badge || null,
        rtp: productForm.rtp.trim() || '97.0%',
        playableType: productForm.playableType,
        minBet: Number(productForm.minBet) || 10,
        maxMultiplier: productForm.maxMultiplier.trim() || '5,000x',
        isLive: productForm.isLive || productForm.category === 'live',
        isActive: productForm.isActive,
        sortOrder: Number(productForm.sortOrder) || 0,
      };

      const isEdit = typeof productForm.id === 'number';
      const url = isEdit
        ? `/api/admin/panel/products/${productForm.id}`
        : '/api/admin/panel/products';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'প্রডাক্ট সেভ করা যায়নি।');
        return;
      }

      notify('success', data.message || 'প্রডাক্ট সেভ হয়েছে।');
      setProductModalOpen(false);
      await fetchProducts();
      onProductsChanged?.();
    } catch {
      notify('error', 'প্রডাক্ট সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setProductSaving(false);
    }
  };

  const handleToggleProductActive = async (prod: AdminProductRecord) => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch(`/api/admin/panel/products/${prod.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify({ isActive: !prod.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, isActive: !prod.isActive } : p))
      );
      notify(
        'success',
        !prod.isActive
          ? `"${prod.titleBn}" সাইটে চালু করা হয়েছে।`
          : `"${prod.titleBn}" সাইট থেকে হাইড করা হয়েছে।`
      );
      onProductsChanged?.();
    } catch {
      notify('error', 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।');
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deleteConfirmTarget) return;
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    try {
      const res = await fetch(`/api/admin/panel/products/${deleteConfirmTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'প্রডাক্ট ডিলিট করা যায়নি।');
        return;
      }
      notify('success', data.message || 'প্রডাক্ট বাদ দেওয়া হয়েছে।');
      setDeleteConfirmTarget(null);
      await fetchProducts();
      onProductsChanged?.();
    } catch {
      notify('error', 'প্রডাক্ট বাদ দিতে সমস্যা হয়েছে।');
    }
  };

  const handleRestoreDefaults = async () => {
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setProductsLoading(true);
    try {
      const res = await fetch('/api/admin/panel/products/restore-defaults', {
        method: 'POST',
        headers: { Authorization: authHdr },
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'ডিফল্ট প্রডাক্ট রিস্টোর ব্যর্থ।');
        return;
      }
      notify('success', data.message || 'ডিফল্ট প্রডাক্ট রিস্টোর হয়েছে।');
      if (Array.isArray(data.products)) setProducts(data.products);
      onProductsChanged?.();
    } catch {
      notify('error', 'সার্ভার ত্রুটির কারণে রিস্টোর করা যায়নি।');
    } finally {
      setProductsLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const authHdr = await getBearerHeader();
    if (!authHdr) return;
    setSettingsSaving(true);
    try {
      const res = await fetch('/api/admin/panel/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHdr,
        },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data?.message || 'সেটিংস সেভ করা যায়নি।');
        return;
      }
      if (data.settings) {
        setSettingsForm(data.settings);
        onSettingsChanged?.(data.settings);
      }
      notify('success', data.message || 'সেটিংস আপডেট হয়েছে।');
    } catch {
      notify('error', 'সেটিংস সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setSettingsSaving(false);
    }
  };

  // Metrics & filtered lists
  const pendingDepositsCount = useMemo(
    () => deposits.filter((d) => d.status === 'pending').length,
    [deposits]
  );
  const pendingWithdrawalsCount = useMemo(
    () => withdrawals.filter((w) => w.status === 'pending').length,
    [withdrawals]
  );
  const totalApprovedDepositAmount = useMemo(
    () =>
      deposits
        .filter((d) => d.status === 'approved')
        .reduce((sum, d) => sum + Number(d.amount || 0), 0),
    [deposits]
  );

  // Per-category item counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const p of products) {
      const cat = String(p.category || 'slots');
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [products]);

  const selectableCategories = useMemo(
    () => categories.filter((c) => c.id !== 'all'),
    [categories]
  );

  const selectedCategoryMeta = useMemo(() => {
    if (productCategoryFilter === 'all') return null;
    return categories.find((c) => c.id === productCategoryFilter) || null;
  }, [categories, productCategoryFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category !== productCategoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${p.titleBn} ${p.titleEn} ${p.provider} ${p.slug} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, productSearch, productCategoryFilter]);

  const selectCategoryWorkspace = (catId: string) => {
    setProductCategoryFilter(catId);
    setActiveTab('products');
  };

  // Loading state
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">এডমিন সেশন যাচাই করা হচ্ছে...</p>
        </div>
      </div>
    );
  }

  // Dedicated Admin Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#111827] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Babu22 এডমিন প্যানেল</h1>
                <p className="text-xs text-slate-400">নিরাপদ পেমেন্ট, ক্যাটাগরি ও প্রডাক্ট ম্যানেজমেন্ট</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AdminThemeToggleBtn />
              <button
                type="button"
                onClick={onBackToStorefront}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                সাইট
              </button>
            </div>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handlePasscodeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {passcodeConfigured
                  ? 'এডমিন পাসকোড দিন'
                  : 'প্রথমবার সেটআপ: নতুন এডমিন পাসকোড তৈরি করুন'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={passcodeConfigured ? '••••••••' : 'নূন্যতম ৬ অক্ষরের পাসকোড'}
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white outline-none"
                  required
                  minLength={passcodeConfigured ? 1 : 6}
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!passcodeConfigured && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  পাসকোড নিশ্চিত করুন
                </label>
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcodeConfirm}
                  onChange={(e) => setPasscodeConfirm(e.target.value)}
                  placeholder="আবার পাসকোড লিখুন"
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  required
                  minLength={6}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm transition-colors"
            >
              {authSubmitting
                ? 'যাচাই করা হচ্ছে...'
                : passcodeConfigured
                ? 'এডমিন প্যানেলে প্রবেশ করুন'
                : 'পাসকোড সেট করে প্রবেশ করুন'}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[11px]">
              <span className="px-2 bg-[#111827] text-slate-500">অথবা</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleAdminLogin}
            disabled={authSubmitting}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold transition-colors"
          >
            অনুমোদিত Google অ্যাকাউন্ট দিয়ে লগইন
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar with EVERY Category Separated Individually */}
      <aside className="w-full lg:w-64 lg:min-h-screen bg-[#111827] border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col shrink-0">
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-tight text-white">Babu22 Admin</span>
          </div>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="lg:hidden text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            লগআউট
          </button>
        </div>

        <nav className="p-2.5 space-y-1 overflow-y-auto flex-1">
          {/* Group 1: Finance & Players */}
          <div className="px-2.5 pt-1 pb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              অর্থ, প্লেয়ার ও সেটিংস
            </span>
          </div>
          <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'payments'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                পেমেন্ট অ্যাপ্রুভাল
              </span>
              {pendingDepositsCount + pendingWithdrawalsCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {pendingDepositsCount + pendingWithdrawalsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('players')}
              className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'players'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                প্লেয়ার ও ওয়ালেট
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800 text-slate-300">
                {players.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'settings'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              পেমেন্ট নম্বর ও সীমা
            </button>
          </div>

          {/* Group 2: Individual Home Strips & Banners */}
          <div className="pt-2.5 mt-2 border-t border-slate-800/80">
            <div className="px-2.5 pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                হোম স্ট্রিপ ও ব্যানার
              </span>
            </div>
            <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('feature_top_ticker')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_top_ticker'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Megaphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  টপ প্রোমো টিকার
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    features.topTicker.isActive ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_dynamic_strip')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_dynamic_strip'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  ডায়নামিক অফার স্ট্রিপ
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.dynamicStrip.cards.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_top_win_strip')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_top_win_strip'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  টপ উইন ফিড স্ট্রিপ
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.topWinStrip.winners.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_banners')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_banners'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  প্রোমো ও হিরো ব্যানার
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.banners.promoSlides.length + features.banners.heroSlides.length}
                </span>
              </button>
            </div>
          </div>

          {/* Group 3: Wheels, Jackpot & Showcases */}
          <div className="pt-2.5 mt-2 border-t border-slate-800/80">
            <div className="px-2.5 pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                চাকা, জ্যাকপট ও শোকেস
              </span>
            </div>
            <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('feature_jackpot_spin')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_jackpot_spin'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Disc className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  জ্যাকপট মেগা হুইল
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    features.jackpotSpin.isActive ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_daily_spin')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_daily_spin'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Disc className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  দৈনিক ফ্রি স্পিন
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {features.dailySpin.cooldownHours}h
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_jackpot')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_jackpot'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  জ্যাকপট ও Top 50
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    features.jackpot.tickerActive ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_slots')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_slots'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  স্লটস ও All Slots
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.slotShowcase.items.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_casino')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_casino'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Radio className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  ক্যাসিনো ও রুলেট
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.rouletteShowcase.items.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_referral')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_referral'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  রেফার সিস্টেম
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    features.referral.isActive ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Group 4: VIP, Support, Notifications & Site Branding */}
          <div className="pt-2.5 mt-2 border-t border-slate-800/80">
            <div className="px-2.5 pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                সিস্টেম, VIP ও ব্র্যান্ডিং
              </span>
            </div>
            <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('feature_vip')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_vip'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  VIP ক্লাব ও র‍্যাঙ্ক
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.vip.tiers.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_notifications')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_notifications'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  বোনাস ও নোটিফিকেশন
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                  {features.extras.notifications.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_support')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_support'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Headphones className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  লাইভ সাপোর্ট ও চ্যাট
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    features.extras.supportActive !== false ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('feature_header_footer')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'feature_header_footer'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <LayoutTemplate className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  হেডার, ন্যাভ ও ফুটার
                </span>
              </button>
            </div>
          </div>

          {/* Group 5: Categories, Sections & Catalog */}
          <div className="pt-2.5 mt-2 border-t border-slate-800/80">
            <div className="px-2.5 pb-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                গেম ক্যাটালগ ও ক্যাটাগরি
              </span>
              <button
                type="button"
                onClick={openAddCategoryModal}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-0.5"
                title="নতুন ক্যাটাগরি যোগ করুন"
              >
                <Plus className="w-3.5 h-3.5" />
                নতুন
              </button>
            </div>

            <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'categories'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <FolderKanban className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  সব সেকশন টগল ও ক্যাটাগরি
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800 text-slate-300">
                  {sections.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectCategoryWorkspace('all')}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'products' && productCategoryFilter === 'all'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                  সব প্রডাক্ট একসাথে
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800 text-slate-300">
                  {products.length}
                </span>
              </button>

              {selectableCategories.map((cat) => {
                const isSelected = activeTab === 'products' && productCategoryFilter === cat.id;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectCategoryWorkspace(cat.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {renderCategoryIcon(cat.iconName, 'w-3.5 h-3.5 shrink-0')}
                      <span className={`truncate ${!cat.isActive ? 'line-through text-slate-500' : ''}`}>
                        {cat.labelBn}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          cat.isActive ? 'bg-emerald-400' : 'bg-slate-600'
                        }`}
                      />
                      <span className="px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded bg-slate-800/90 text-slate-300">
                        {count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="hidden lg:flex p-3 border-t border-slate-800 flex-col gap-2">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-800/70 hover:bg-slate-800 border border-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            মেইন সাইট দেখুন
          </button>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30"
          >
            <LogOut className="w-3.5 h-3.5" />
            লগআউট
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 px-4 sm:px-6 bg-[#111827] border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm truncate">
            <span className="text-slate-400">Admin</span>
            <span className="text-slate-600">/</span>
            <span className="font-semibold text-white truncate">
              {activeTab === 'payments'
                ? 'পেমেন্ট অ্যাপ্রুভাল'
                : activeTab === 'players'
                ? 'প্লেয়ার অ্যাকাউন্ট ও ওয়ালেট কন্ট্রোল'
                : activeTab === 'feature_top_ticker'
                ? 'টপ প্রোমো টিকার সেক্টর'
                : activeTab === 'feature_dynamic_strip'
                ? 'ডায়নামিক অফার স্ট্রিপ সেক্টর'
                : activeTab === 'feature_top_win_strip'
                ? 'টপ উইন ফিড স্ট্রিপ সেক্টর'
                : activeTab === 'feature_jackpot_spin'
                ? 'জ্যাকপট মেগা হুইল স্পিন সেক্টর'
                : activeTab === 'feature_referral'
                ? 'রেফার সিস্টেম ম্যানেজ'
                : activeTab === 'feature_daily_spin'
                ? 'দৈনিক স্পিন চাকা ও টাইমার'
                : activeTab === 'feature_slots'
                ? 'স্লটস ও All Slots শোকেস'
                : activeTab === 'feature_casino'
                ? 'লাইভ ক্যাসিনো ও All Roulette'
                : activeTab === 'feature_banners'
                ? 'প্রোমো ও হিরো ব্যানার'
                : activeTab === 'feature_jackpot'
                ? 'গ্র্যান্ড জ্যাকপট ও Top 50 উইনার্স'
                : activeTab === 'feature_vip'
                ? 'VIP ক্লাব, র‍্যাঙ্ক ও ক্যাশব্যাক'
                : activeTab === 'feature_notifications'
                ? 'ওয়েলকাম বোনাস ও নোটিফিকেশন ফিড'
                : activeTab === 'feature_support'
                ? 'লাইভ সাপোর্ট ও চ্যাট সেক্টর'
                : activeTab === 'feature_header_footer'
                ? 'ব্র্যান্ডিং, হেডার, মোবাইল ন্যাভ ও ফুটার'
                : activeTab === 'categories'
                ? 'সব সেকশন টগল ও ক্যাটাগরি ম্যানেজ'
                : activeTab === 'products'
                ? selectedCategoryMeta
                  ? `${selectedCategoryMeta.labelBn} (${selectedCategoryMeta.id})`
                  : 'সব প্রডাক্ট ও গেম'
                : 'পেমেন্ট সেটিংস'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <AdminThemeToggleBtn />
            <button
              type="button"
              onClick={onBackToStorefront}
              className="lg:hidden px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              সাইট
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab.startsWith('feature_')) fetchFeatures();
                else if (activeTab === 'players') fetchPlayers();
                else if (activeTab === 'categories') fetchCategoriesAndSections();
                else if (activeTab === 'products') {
                  fetchProducts();
                  fetchCategoriesAndSections();
                } else fetchPayments();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  paymentsLoading ||
                  productsLoading ||
                  categoriesLoading ||
                  featuresLoading ||
                  playersLoading
                    ? 'animate-spin'
                    : ''
                }`}
              />
              রিফ্রেশ
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {bannerNotice && (
          <div className="mx-4 sm:mx-6 mt-4">
            <div
              className={`px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-3 ${
                bannerNotice.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span className="flex items-center gap-2">
                {bannerNotice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                {bannerNotice.text}
              </span>
              <button
                type="button"
                onClick={() => setBannerNotice(null)}
                className="opacity-70 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-6 space-y-6 flex-1">
          {/* PLAYERS WORKSPACE */}
          {activeTab === 'players' && (
            <PlayersAdminTab
              users={players}
              loading={playersLoading}
              onAdjustUser={handleAdjustPlayer}
            />
          )}

          {/* INDIVIDUAL FEATURE WORKSPACES */}
          {activeTab === 'feature_top_ticker' && (
            <TopStripsFeatureEditor
              mode="topTicker"
              topTicker={features.topTicker}
              saving={featureSaving}
              onSaveTopTicker={next => handleSaveFeature('topTicker', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('topTicker')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_dynamic_strip' && (
            <TopStripsFeatureEditor
              mode="dynamicStrip"
              dynamicStrip={features.dynamicStrip}
              saving={featureSaving}
              onSaveDynamicStrip={next => handleSaveFeature('dynamicStrip', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('dynamicStrip')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_top_win_strip' && (
            <TopStripsFeatureEditor
              mode="topWinStrip"
              topWinStrip={features.topWinStrip}
              saving={featureSaving}
              onSaveTopWinStrip={next => handleSaveFeature('topWinStrip', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('topWinStrip')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_jackpot_spin' && (
            <JackpotSpinFeatureEditor
              config={features.jackpotSpin}
              saving={featureSaving}
              onSave={next => handleSaveFeature('jackpotSpin', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('jackpotSpin')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_referral' && (
            <ReferralFeatureEditor
              config={features.referral}
              saving={featureSaving}
              onSave={next => handleSaveFeature('referral', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('referral')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_daily_spin' && (
            <DailySpinFeatureEditor
              config={features.dailySpin}
              saving={featureSaving}
              onSave={next => handleSaveFeature('dailySpin', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('dailySpin')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_slots' && (
            <ShowcaseFeatureEditor
              mode="slots"
              slotConfig={features.slotShowcase}
              saving={featureSaving}
              onSaveSlot={next => handleSaveFeature('slotShowcase', next)}
              onSaveRoulette={async () => {}}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('slotShowcase')}
              onUploadImage={uploadFeatureImage}
              onOpenCatalogCategory={catId => selectCategoryWorkspace(catId)}
            />
          )}

          {activeTab === 'feature_casino' && (
            <ShowcaseFeatureEditor
              mode="roulette"
              rouletteConfig={features.rouletteShowcase}
              saving={featureSaving}
              onSaveSlot={async () => {}}
              onSaveRoulette={next => handleSaveFeature('rouletteShowcase', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('rouletteShowcase')}
              onUploadImage={uploadFeatureImage}
              onOpenCatalogCategory={catId => selectCategoryWorkspace(catId)}
            />
          )}

          {activeTab === 'feature_banners' && (
            <BannersFeatureEditor
              config={features.banners}
              saving={featureSaving}
              onSave={next => handleSaveFeature('banners', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('banners')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_jackpot' && (
            <JackpotPoolFeatureEditor
              config={features.jackpot}
              saving={featureSaving}
              onSave={next => handleSaveFeature('jackpot', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('jackpot')}
              onUploadImage={uploadFeatureImage}
            />
          )}

          {activeTab === 'feature_vip' && (
            <VipFeatureEditor
              config={features.vip}
              saving={featureSaving}
              onSave={next => handleSaveFeature('vip', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('vip')}
            />
          )}

          {activeTab === 'feature_notifications' && (
            <NotificationsBonusEditor
              extras={features.extras}
              saving={featureSaving}
              onSaveExtras={next => handleSaveFeature('extras', next)}
              onRestoreExtras={() => handleRestoreFeatureDefaults('extras')}
            />
          )}

          {activeTab === 'feature_support' && (
            <SupportFeatureEditor
              extras={features.extras}
              saving={featureSaving}
              onSaveExtras={next => handleSaveFeature('extras', next)}
              onRestoreExtras={() => handleRestoreFeatureDefaults('extras')}
            />
          )}

          {activeTab === 'feature_header_footer' && (
            <HeaderFooterFeatureEditor
              config={features.headerFooter}
              saving={featureSaving}
              onSave={next => handleSaveFeature('headerFooter', next)}
              onRestoreDefaults={() => handleRestoreFeatureDefaults('headerFooter')}
            />
          )}

          {/* TAB 1: PAYMENTS APPROVAL */}
          {activeTab === 'payments' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">পেন্ডিং ডিপোজিট</div>
                  <div className="mt-1.5 text-2xl font-bold text-amber-400 tabular-nums">
                    {pendingDepositsCount}
                  </div>
                </div>
                <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">পেন্ডিং উইথড্রয়াল</div>
                  <div className="mt-1.5 text-2xl font-bold text-sky-400 tabular-nums">
                    {pendingWithdrawalsCount}
                  </div>
                </div>
                <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">মোট অনুমোদিত ডিপোজিট</div>
                  <div className="mt-1.5 text-2xl font-bold text-emerald-400 tabular-nums">
                    ৳ {totalApprovedDepositAmount.toLocaleString('en-US')}
                  </div>
                </div>
              </div>

              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentSubTab('deposits')}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-colors ${
                        paymentSubTab === 'deposits'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <ArrowDownLeft className="w-4 h-4" />
                      ডিপোজিট ({deposits.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentSubTab('withdrawals')}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-colors ${
                        paymentSubTab === 'withdrawals'
                          ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                          : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      উইথড্রয়াল ({withdrawals.length})
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={paymentSearch}
                        onChange={(e) => setPaymentSearch(e.target.value)}
                        placeholder="Request ID, TrxID, ইউজার, নম্বর..."
                        className="w-full sm:w-64 bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1 flex-wrap bg-[#0B1120] p-1 rounded-lg border border-slate-700">
                      {[
                        { value: 'all', label: 'সব' },
                        { value: 'pending', label: 'Pending' },
                        {
                          value: paymentSubTab === 'deposits' ? 'approved' : 'completed',
                          label: paymentSubTab === 'deposits' ? 'Approved' : 'Completed',
                        },
                        { value: 'rejected', label: 'Rejected' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setPaymentStatusFilter(opt.value)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            paymentStatusFilter === opt.value
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {paymentSubTab === 'deposits' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                          <th className="py-2.5 pr-3">রিকোয়েস্ট আইডি</th>
                          <th className="py-2.5 px-3">ইউজার</th>
                          <th className="py-2.5 px-3">মেথড ও নম্বর</th>
                          <th className="py-2.5 px-3">পরিমাণ</th>
                          <th className="py-2.5 px-3">TrxID</th>
                          <th className="py-2.5 px-3">স্ক্রিনশট</th>
                          <th className="py-2.5 px-3">স্ট্যাটাস</th>
                          <th className="py-2.5 px-3">সময়</th>
                          <th className="py-2.5 pl-3 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-xs">
                        {deposits.map((dep) => {
                          const isBusy = processingRequestCode === dep.requestCode;
                          return (
                            <tr key={dep.id} className="hover:bg-slate-800/30">
                              <td className="py-3 pr-3 font-mono text-slate-200 whitespace-nowrap">
                                {dep.requestCode}
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-semibold text-white">{dep.username}</div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  {dep.userUid.slice(0, 14)}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span className="uppercase font-semibold text-amber-400">
                                  {dep.method}
                                </span>
                                <div className="text-[11px] text-slate-400 font-mono">
                                  {dep.senderNumber}
                                </div>
                              </td>
                              <td className="py-3 px-3 font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                                ৳ {Number(dep.amount).toLocaleString('en-US')}
                              </td>
                              <td className="py-3 px-3 font-mono text-slate-200 whitespace-nowrap">
                                {dep.trxId}
                              </td>
                              <td className="py-3 px-3">
                                {dep.screenshotUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewScreenshotUrl(dep.screenshotUrl || null)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200"
                                  >
                                    <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                                    দেখুন
                                  </button>
                                ) : (
                                  <span className="text-slate-600">—</span>
                                )}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                    dep.status === 'approved'
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                      : dep.status === 'rejected'
                                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  {dep.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-400 whitespace-nowrap tabular-nums">
                                {formatDateTime(dep.createdAt)}
                              </td>
                              <td className="py-3 pl-3 text-right whitespace-nowrap">
                                {dep.status === 'pending' ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleDepositDecision(dep.requestCode, 'approve')
                                      }
                                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => {
                                        setRejectReasonInput('');
                                        setRejectModalTarget({
                                          type: 'deposit',
                                          requestCode: dep.requestCode,
                                          amount: Number(dep.amount),
                                          username: dep.username,
                                        });
                                      }}
                                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-500">
                                    {dep.rejectionReason ? dep.rejectionReason : 'প্রসেসড'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}

                        {!paymentsLoading && deposits.length === 0 && (
                          <tr>
                            <td colSpan={9} className="py-10 text-center text-slate-500">
                              কোনো ডিপোজিট রিকোয়েস্ট পাওয়া যায়নি।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {paymentSubTab === 'withdrawals' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                          <th className="py-2.5 pr-3">রিকোয়েস্ট আইডি</th>
                          <th className="py-2.5 px-3">ইউজার</th>
                          <th className="py-2.5 px-3">মেথড</th>
                          <th className="py-2.5 px-3">অ্যাকাউন্ট নম্বর</th>
                          <th className="py-2.5 px-3">পরিমাণ</th>
                          <th className="py-2.5 px-3">স্ট্যাটাস</th>
                          <th className="py-2.5 px-3">সময়</th>
                          <th className="py-2.5 pl-3 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-xs">
                        {withdrawals.map((wth) => {
                          const isBusy = processingRequestCode === wth.requestCode;
                          return (
                            <tr key={wth.id} className="hover:bg-slate-800/30">
                              <td className="py-3 pr-3 font-mono text-slate-200 whitespace-nowrap">
                                {wth.requestCode}
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-semibold text-white">{wth.username}</div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  {wth.userUid.slice(0, 14)}
                                </div>
                              </td>
                              <td className="py-3 px-3 uppercase font-semibold text-sky-400 whitespace-nowrap">
                                {wth.method}
                              </td>
                              <td className="py-3 px-3 font-mono text-slate-200 whitespace-nowrap">
                                {wth.accountNumber}
                              </td>
                              <td className="py-3 px-3 font-bold text-amber-400 tabular-nums whitespace-nowrap">
                                ৳ {Number(wth.amount).toLocaleString('en-US')}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                    wth.status === 'completed'
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                      : wth.status === 'rejected'
                                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  {wth.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-400 whitespace-nowrap tabular-nums">
                                {formatDateTime(wth.createdAt)}
                              </td>
                              <td className="py-3 pl-3 text-right whitespace-nowrap">
                                {wth.status === 'pending' ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleWithdrawalDecision(wth.requestCode, 'approve')
                                      }
                                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => {
                                        setRejectReasonInput('');
                                        setRejectModalTarget({
                                          type: 'withdraw',
                                          requestCode: wth.requestCode,
                                          amount: Number(wth.amount),
                                          username: wth.username,
                                        });
                                      }}
                                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      Reject & Refund
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-500">
                                    {wth.rejectionReason ? wth.rejectionReason : 'প্রসেসড'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}

                        {!paymentsLoading && withdrawals.length === 0 && (
                          <tr>
                            <td colSpan={8} className="py-10 text-center text-slate-500">
                              কোনো উইথড্রয়াল রিকোয়েস্ট পাওয়া যায়নি।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: SEPARATED CATEGORIES & APP SECTIONS MANAGER */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* All App Game Categories */}
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <FolderKanban className="w-4 h-4 text-amber-400" />
                      অ্যাপের সকল গেম ক্যাটাগরি ({selectableCategories.length})
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      প্রত্যেকটা ক্যাটাগরি আলাদাভাবে সাজানো — নতুন ক্যাটাগরি যোগ করুন, এডিট করুন, চালু/বন্ধ করুন বা বাতিল করুন।
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreDefaultCategories}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      ডিফল্ট ক্যাটাগরি
                    </button>
                    <button
                      type="button"
                      onClick={openAddCategoryModal}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      নতুন ক্যাটাগরি যোগ করুন
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {selectableCategories.map((cat) => {
                    const count = categoryCounts[cat.id] || 0;
                    return (
                      <div
                        key={cat.id}
                        className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                          cat.isActive
                            ? 'bg-[#0B1120] border-slate-800'
                            : 'bg-[#0B1120]/50 border-slate-800/60 opacity-75'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
                              {renderCategoryIcon(cat.iconName, 'w-4 h-4')}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">
                                {cat.labelBn}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {cat.id} · {count} টি আইটেম
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleCategoryActive(cat)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold border shrink-0 ${
                              cat.isActive
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {cat.isActive ? 'চালু' : 'বন্ধ'}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => selectCategoryWorkspace(cat.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold"
                          >
                            আইটেম দেখুন / যোগ করুন
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditCategoryModal(cat)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
                              title="ক্যাটাগরি এডিট"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteCategoryTarget(cat)}
                              className="px-2 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 border border-rose-500/30 text-rose-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1"
                              title="ক্যাটাগরি বাতিল করুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              বাতিল
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Storefront Feature & Showcase Sections */}
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-sky-400" />
                    অ্যাপের হোমপেজ সেকশনসমূহ ({sections.length})
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    হোমপেজের যেকোনো সেকশন আলাদাভাবে চালু বা বাতিল / বন্ধ করতে পারবেন।
                  </p>
                </div>

                <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-[#0B1120]">
                  {sections.map((sec) => (
                    <div
                      key={sec.id}
                      className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{sec.labelBn}</div>
                        <div className="text-xs text-slate-400">{sec.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSectionActive(sec)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 self-start sm:self-center transition-colors ${
                          sec.isActive
                            ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {sec.isActive ? 'চালু (Active)' : 'বাতিল / বন্ধ (Hidden)'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PER-CATEGORY OR ALL PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              {/* Horizontal Individual Category Switcher Strip */}
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-3 flex items-center gap-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setProductCategoryFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                    productCategoryFilter === 'all'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-[#0B1120] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  সব ({products.length})
                </button>
                {selectableCategories.map((cat) => {
                  const active = productCategoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setProductCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border inline-flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-[#0B1120] text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span>{cat.labelBn}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        ({categoryCounts[cat.id] || 0})
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={openAddCategoryModal}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border border-dashed border-amber-500/40 text-amber-400 hover:bg-amber-500/10 inline-flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  নতুন ক্যাটাগরি
                </button>
              </div>

              {/* Main Category Workspace Card */}
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      {selectedCategoryMeta ? (
                        <>
                          {renderCategoryIcon(selectedCategoryMeta.iconName, 'w-4 h-4')}
                          <span>{selectedCategoryMeta.labelBn}</span>
                          <span className="text-xs font-mono text-slate-400">
                            ({filteredProducts.length} টি)
                          </span>
                          {!selectedCategoryMeta.isActive && (
                            <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px]">
                              ক্যাটাগরি বন্ধ
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <LayoutGrid className="w-4 h-4 text-amber-400" />
                          <span>সব ক্যাটাগরির প্রডাক্ট ({filteredProducts.length})</span>
                        </>
                      )}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedCategoryMeta
                        ? `"${selectedCategoryMeta.labelBn}" ক্যাটাগরিতে নতুন প্রডাক্ট/গেম যোগ, এডিট বা বাতিল করুন।`
                        : 'যেকোনো প্রডাক্ট যোগ, এডিট বা স্থায়ীভাবে কাটতে পারবেন।'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {selectedCategoryMeta ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleCategoryActive(selectedCategoryMeta)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                            selectedCategoryMeta.isActive
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {selectedCategoryMeta.isActive ? 'ক্যাটাগরি চালু' : 'ক্যাটাগরি বন্ধ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditCategoryModal(selectedCategoryMeta)}
                          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          নাম/আইকন
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCategoryTarget(selectedCategoryMeta)}
                          className="px-3 py-2 rounded-lg bg-rose-600/20 hover:bg-rose-600 border border-rose-500/30 text-rose-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          ক্যাটাগরি বাতিল
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRestoreDefaults}
                        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        ডিফল্ট রিস্টোর
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openAddProductModal(productCategoryFilter)}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      {selectedCategoryMeta
                        ? `${selectedCategoryMeta.labelBn}-এ যোগ করুন`
                        : 'নতুন প্রডাক্ট যোগ করুন'}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="প্রডাক্টের নাম বা প্রোভাইডার দিয়ে খুঁজুন..."
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                        <th className="py-2.5 pr-3">প্রডাক্ট</th>
                        <th className="py-2.5 px-3">ক্যাটাগরি ও প্রোভাইডার</th>
                        <th className="py-2.5 px-3">বেট ও RTP</th>
                        <th className="py-2.5 px-3">ব্যাজ</th>
                        <th className="py-2.5 px-3">স্ট্যাটাস</th>
                        <th className="py-2.5 pl-3 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-xs">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-800/30">
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.image}
                                alt={prod.titleEn}
                                className="w-11 h-11 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-900"
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate max-w-[200px]">
                                  {prod.titleBn}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                  {prod.titleEn}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="text-slate-200 font-medium">{prod.provider}</div>
                            <div className="text-[11px] text-slate-500 uppercase">
                              {categories.find((c) => c.id === prod.category)?.labelBn || prod.category}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap tabular-nums">
                            <div className="text-slate-200">Min ৳{prod.minBet}</div>
                            <div className="text-[11px] text-slate-500">RTP {prod.rtp}</div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {prod.badge ? (
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                                {prod.badge}
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleProductActive(prod)}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                                prod.isActive
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                              }`}
                            >
                              {prod.isActive ? 'সক্রিয় (Live)' : 'লুকানো (Hidden)'}
                            </button>
                          </td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(prod)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
                                title="এডিট করুন"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmTarget(prod)}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 border border-rose-500/30 text-rose-300 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
                                title="প্রডাক্ট কাটুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                কাটুন
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {!productsLoading && filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-slate-500">
                            এই ক্যাটাগরিতে কোনো প্রডাক্ট নেই। উপরে বাটনে ক্লিক করে নতুন প্রডাক্ট যোগ করুন।
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PAYMENT SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-[#111827] border border-slate-800 rounded-xl p-5 sm:p-6 max-w-3xl space-y-5"
            >
              <div>
                <h2 className="text-base font-bold text-white">পেমেন্ট নম্বর ও লিমিট সেটিংস</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  ডিপোজিট ও উইথড্রয়াল ফর্মে ইউজাররা এই নম্বর এবং লিমিট দেখতে পাবেন।
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">bKash নম্বর</label>
                  <input
                    type="text"
                    value={settingsForm.bkashNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, bkashNumber: e.target.value }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Nagad নম্বর</label>
                  <input
                    type="text"
                    value={settingsForm.nagadNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, nagadNumber: e.target.value }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Rocket নম্বর</label>
                  <input
                    type="text"
                    value={settingsForm.rocketNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, rocketNumber: e.target.value }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Upay নম্বর</label>
                  <input
                    type="text"
                    value={settingsForm.upayNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, upayNumber: e.target.value }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">মিনিমাম ডিপোজিট</label>
                  <input
                    type="number"
                    value={settingsForm.minDeposit}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, minDeposit: Number(e.target.value) || 0 }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">ম্যাক্স ডিপোজিট</label>
                  <input
                    type="number"
                    value={settingsForm.maxDeposit}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, maxDeposit: Number(e.target.value) || 0 }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">মিনিমাম উইথড্র</label>
                  <input
                    type="number"
                    value={settingsForm.minWithdrawal}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, minWithdrawal: Number(e.target.value) || 0 }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">ম্যাক্স উইথড্র</label>
                  <input
                    type="number"
                    value={settingsForm.maxWithdrawal}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, maxWithdrawal: Number(e.target.value) || 0 }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">ঘোষণা (Announcement)</label>
                <textarea
                  rows={2}
                  value={settingsForm.announcement}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, announcement: e.target.value }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.maintenanceMode}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, maintenanceMode: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-[#0B1120] text-amber-500"
                  />
                  রক্ষণাবেক্ষণ মোড (Maintenance Mode)
                </label>

                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm"
                >
                  {settingsSaving ? 'সেভ হচ্ছে...' : 'সেটিংস সেভ করুন'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Screenshot Preview Modal */}
      {previewScreenshotUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewScreenshotUrl(null)}
        >
          <div
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-xl w-full p-4 space-y-3 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">পেমেন্ট স্ক্রিনশট</span>
              <button
                type="button"
                onClick={() => setPreviewScreenshotUrl(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={previewScreenshotUrl}
              alt="Deposit Receipt"
              className="w-full max-h-[70vh] object-contain rounded-xl bg-black"
            />
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 my-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {rejectModalTarget.type === 'deposit'
                  ? 'ডিপোজিট বাতিল করুন'
                  : 'উইথড্রয়াল বাতিল ও রিফান্ড'}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              রিকোয়েস্ট <span className="font-mono text-amber-400">{rejectModalTarget.requestCode}</span> (
              {rejectModalTarget.username} — ৳{rejectModalTarget.amount.toLocaleString('en-US')})
            </p>
            <div className="space-y-2">
              <label className="block text-xs text-slate-400">দ্রুত কারণ নির্বাচন করুন বা নিচে লিখুন:</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'ভুল TrxID',
                  'টাকা পাওয়া যায়নি',
                  'অস্পষ্ট স্ক্রিনশট',
                  'প্রেরক নম্বর অমিল',
                  'ডুপ্লিকেট রিকোয়েস্ট',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setRejectReasonInput(reason)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      rejectReasonInput === reason
                        ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                        : 'bg-[#0B1120] border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={rejectReasonInput}
                onChange={(e) => setRejectReasonInput(e.target.value)}
                placeholder="যেমন: TrxID সঠিক নয় বা পেমেন্ট পাওয়া যায়নি"
                className="w-full bg-[#0B1120] border border-slate-700 focus:border-rose-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                ফিরে যান
              </button>
              <button
                type="button"
                disabled={processingRequestCode === rejectModalTarget.requestCode}
                onClick={() => {
                  if (rejectModalTarget.type === 'deposit') {
                    handleDepositDecision(
                      rejectModalTarget.requestCode,
                      'reject',
                      rejectReasonInput
                    );
                  } else {
                    handleWithdrawalDecision(
                      rejectModalTarget.requestCode,
                      'reject',
                      rejectReasonInput
                    );
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
              >
                নিশ্চিত Reject করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {deleteCategoryTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-sm w-full p-5 space-y-4 my-auto">
            <h3 className="text-sm font-bold text-white">ক্যাটাগরি বাতিল নিশ্চিতকরণ</h3>
            <p className="text-xs text-slate-300">
              আপনি কি <strong className="text-amber-400">{deleteCategoryTarget.labelBn}</strong> ক্যাটাগরিটি অ্যাপ থেকে বাতিল করতে চান? চাইলে পরে ডিফল্ট রিস্টোর থেকে ফিরিয়ে আনতে পারবেন।
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCategoryTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                ফিরে যান
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCategory}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
              >
                হ্যাঁ, বাতিল করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveCategory}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {categoryForm.editingId ? 'ক্যাটাগরি এডিট করুন' : 'নতুন ক্যাটাগরি যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">ক্যাটাগরির নাম (বাংলা/ইংরেজি) *</label>
              <input
                type="text"
                required
                value={categoryForm.labelBn}
                onChange={(e) => setCategoryForm((f) => ({ ...f, labelBn: e.target.value }))}
                placeholder="যেমন: জ্যাকপট স্পেশাল / ফিশিং গেমস"
                className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            {!categoryForm.editingId && (
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  ক্যাটাগরি স্লাগ আইডি (ঐচ্ছিক, ইংরেজিতে)
                </label>
                <input
                  type="text"
                  value={categoryForm.id}
                  onChange={(e) => setCategoryForm((f) => ({ ...f, id: e.target.value }))}
                  placeholder="যেমন: fishing_games"
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white font-mono outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-300 mb-1">আইকন</label>
              <select
                value={categoryForm.iconName}
                onChange={(e) => setCategoryForm((f) => ({ ...f, iconName: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic.value} value={ic.value}>
                    {ic.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={categorySaving}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold"
              >
                {categorySaving
                  ? 'সেভ হচ্ছে...'
                  : categoryForm.editingId
                  ? 'আপডেট করুন'
                  : 'ক্যাটাগরি যোগ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-sm w-full p-5 space-y-4 my-auto">
            <h3 className="text-sm font-bold text-white">প্রডাক্ট বাদ দেওয়ার নিশ্চিতকরণ</h3>
            <p className="text-xs text-slate-300">
              আপনি কি নিশ্চিতভাবে <strong className="text-amber-400">{deleteConfirmTarget.titleBn}</strong> প্রডাক্টটি স্থায়ীভাবে কেটে ফেলতে চান?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
              >
                হ্যাঁ, কেটে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-xl w-full p-5 space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {productForm.id ? 'প্রডাক্ট এডিট করুন' : 'নতুন প্রডাক্ট / গেম যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">প্রডাক্টের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={productForm.titleBn}
                  onChange={(e) => setProductForm((f) => ({ ...f, titleBn: e.target.value }))}
                  placeholder="যেমন: গোল্ডেন স্লট প্রো"
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">প্রডাক্টের নাম (ইংরেজি) *</label>
                <input
                  type="text"
                  required
                  value={productForm.titleEn}
                  onChange={(e) => setProductForm((f) => ({ ...f, titleEn: e.target.value }))}
                  placeholder="e.g. Golden Slot Pro"
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">ক্যাটাগরি</label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, category: e.target.value as GameCategory }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {selectableCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.labelBn} ({c.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">প্রোভাইডার</label>
                <select
                  value={productForm.provider}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, provider: e.target.value as GameProvider }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {PROVIDER_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">গেম ইঞ্জিন</label>
                <select
                  value={productForm.playableType}
                  onChange={(e) =>
                    setProductForm((f) => ({
                      ...f,
                      playableType: e.target.value as GameItem['playableType'],
                    }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {ENGINE_OPTIONS.map((eng) => (
                    <option key={eng.value} value={eng.value}>
                      {eng.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">ব্যাজ</label>
                <select
                  value={productForm.badge}
                  onChange={(e) => setProductForm((f) => ({ ...f, badge: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {BADGE_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">মিনিমাম বেট (৳)</label>
                <input
                  type="number"
                  min={1}
                  value={productForm.minBet}
                  onChange={(e) => setProductForm((f) => ({ ...f, minBet: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">RTP / ম্যাক্স মাল্টিপ্লায়ার</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={productForm.rtp}
                    onChange={(e) => setProductForm((f) => ({ ...f, rtp: e.target.value }))}
                    placeholder="97.0%"
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-2.5 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={productForm.maxMultiplier}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, maxMultiplier: e.target.value }))
                    }
                    placeholder="5,000x"
                    className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-2.5 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-slate-300">ছবির লিংক অথবা আপলোড করুন *</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={productForm.image}
                  onChange={(e) => setProductForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://... বা /uploads/products/..."
                  className="flex-1 bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  {imageUploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleProductImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {productForm.image && (
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={productForm.image}
                    alt="Preview"
                    className="w-14 h-14 rounded-lg object-cover border border-slate-700 bg-slate-900"
                  />
                  <span className="text-[11px] text-slate-400">লাইভ কার্ড প্রিভিউ</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isActive}
                  onChange={(e) => setProductForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="rounded border-slate-700 bg-[#0B1120] text-amber-500"
                />
                সাইটে সক্রিয় দেখান
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={productSaving || imageUploading}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold"
                >
                  {productSaving
                    ? 'সেভ হচ্ছে...'
                    : productForm.id
                    ? 'আপডেট সেভ করুন'
                    : 'প্রডাক্ট যোগ করুন'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
