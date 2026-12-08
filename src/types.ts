export type GameCategory =
  | 'all'
  | 'popular'
  | 'live'
  | 'game_show'
  | 'baccarat'
  | 'roulette'
  | 'dice'
  | 'crash'
  | 'slots'
  | 'table'
  | 'mines'
  | (string & {});

export interface AppCategoryItem {
  id: string;
  labelBn: string;
  iconName: string;
  isActive: boolean;
  isSystem?: boolean;
  sortOrder: number;
}

export interface AppSectionConfig {
  id: string;
  labelBn: string;
  description: string;
  isActive: boolean;
}

export type GameProvider =
  | 'All'
  | 'Babu22'
  | 'Spribe'
  | 'Pragmatic Play'
  | 'Evolution'
  | 'Playtech'
  | 'Aura Gaming'
  | 'Royal Gaming'
  | 'Sexy Gaming'
  | 'PG Soft'
  | 'JILI'
  | 'FastSpin'
  | 'JDB'
  | 'NetEnt'
  | 'Hacksaw Gaming'
  | "Play'n GO";

export interface GameItem {
  id: string;
  titleBn: string;
  titleEn: string;
  category: GameCategory;
  provider: GameProvider;
  image: string;
  badge?: 'HOT' | 'NEW' | 'JACKPOT' | 'POPULAR' | 'LIVE';
  rtp: string;
  playableType:
    | 'aviator'
    | 'slots'
    | 'roulette'
    | 'mines'
    | 'dice'
    | 'interactive_live'
    | 'game_show'
    | 'baccarat'
    | 'sicbo'
    | 'babu22'
    | 'under7'
    | 'olympus'
    | 'big_bass'
    | 'starlight'
    | 'hades'
    | 'fortune_tiger'
    | 'fortune_gems_3'
    | 'plinko'
    | 'rodeo'
    | 'gunsmith'
    | 'cowboy_crash'
    | 'crown_of_anuket'
    | 'boom_chest'
    | 'cow_crash'
    | 'drifty'
    | 'elevator'
    | 'charge_buffalo'
    | 'super_ace';
  isLive?: boolean;
  minBet: number;
  maxMultiplier: string;
  studioName?: string;
  dealerName?: string;
  providerLabel?: string;
  slotTheme?: string;
}

export type VIPTier =
  | 'ব্রোঞ্জ'
  | 'সিলভার'
  | 'গোল্ড'
  | 'প্লাটিনাম'
  | 'ডায়মন্ড';

export interface UserWallet {
  balance: number;
  bonusBalance: number;
  totalWon: number;
  totalBet: number;
  vipPoints: number;
  username: string;
  vipTier: VIPTier;
}

export type PaymentMethodType = 'bkash' | 'nagad' | 'rocket' | 'upay' | 'crypto';

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'win' | 'bet';
  amount: number;
  method?: string;
  status: 'সফল' | 'প্রক্রিয়াধীন' | 'বাতিল';
  timestamp: string;
  note?: string;
  trxId?: string;
}

export interface DepositRequestRecord {
  id: string;
  userId: string;
  userEmail?: string;
  username?: string;
  method: PaymentMethodType;
  amount: number;
  senderNumber: string;
  trxId: string;
  screenshotUrl?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  note?: string;
}

export interface WithdrawalRequestRecord {
  id: string;
  userId: string;
  userEmail?: string;
  username?: string;
  method: PaymentMethodType;
  amount: number;
  accountNumber: string;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: string;
  processedAt?: string;
  processedBy?: string;
  payoutReference?: string;
  rejectionReason?: string;
}

export interface AppSettingsRecord {
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;
  upayNumber: string;
  minDeposit: number;
  maxDeposit: number;
  minWithdrawal: number;
  maxWithdrawal: number;
  maintenanceMode: boolean;
  announcement: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminAuditLogRecord {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface PostgresDepositRecord {
  id: number;
  requestCode: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  senderNumber: string;
  trxId: string;
  screenshotUrl?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface PostgresWithdrawalRecord {
  id: number;
  requestCode: string;
  userId: number;
  userUid: string;
  userEmail: string;
  username: string;
  method: string;
  amount: number;
  accountNumber: string;
  status: 'pending' | 'completed' | 'rejected';
  processedBy?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  processedAt?: string | null;
}

export interface ReferralTierConfig {
  rangeLabel: string;
  percent: number;
  subLabel: string;
}

export interface ReferralFeatureConfig {
  isActive: boolean;
  title: string;
  highlightText: string;
  modalTitle: string;
  modalHeadline: string;
  modalSubtitle: string;
  image: string;
  maxCommissionPercent: number;
  boxRewardAmount: number;
  targetReferrals: number;
  tiers: ReferralTierConfig[];
}

export interface DailySpinSegmentConfig {
  id: string;
  label: string;
  wheelText: string;
  amount: number;
  type: 'good_luck' | 'cash' | 'free_game' | 'jackpot_500';
  angle: number;
  color: string;
  textColor: string;
  canWin: boolean;
  isSmallBox?: boolean;
}

export interface DailySpinFeatureConfig {
  isActive: boolean;
  title: string;
  subtitle: string;
  modalSubtitle: string;
  image: string;
  cooldownHours: number;
  winVipPoints: number;
  segments: DailySpinSegmentConfig[];
}

export interface SlotPictureCardConfig {
  id: string;
  image: string;
  title: string;
  provider: string;
  optionTag: string;
  isActive: boolean;
}

export interface SlotPhotoBoardConfig {
  id: string;
  image: string;
  titleEn: string;
  titleBn: string;
  subtitle: string;
  optionTag: string;
  gamesCount: string;
  isActive: boolean;
}

export interface SlotShowcaseFeatureConfig {
  isActive: boolean;
  kickerLabel: string;
  sectionTitle: string;
  items: SlotPictureCardConfig[];
  boards: SlotPhotoBoardConfig[];
}

export interface RoulettePictureCardConfig {
  id: string;
  image: string;
  title: string;
  provider: string;
  optionTag: string;
  isActive: boolean;
}

export interface RouletteShowcaseFeatureConfig {
  isActive: boolean;
  kickerLabel: string;
  sectionTitle: string;
  subtitleLabel: string;
  items: RoulettePictureCardConfig[];
}

export interface PromoSlideConfig {
  id: string;
  image: string;
  title: string;
  action: 'deposit' | 'aviator' | 'spin' | 'referral';
  isActive: boolean;
}

export interface HeroSlideConfig {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaAction: string;
  highlight: string;
  customLogo?: string;
  isActive: boolean;
}

export interface BannersFeatureConfig {
  promoActive: boolean;
  heroActive: boolean;
  heroBackgroundImage: string;
  promoSlides: PromoSlideConfig[];
  heroSlides: HeroSlideConfig[];
}

export interface JackpotFeatureConfig {
  tickerActive: boolean;
  winnersActive: boolean;
  grandJackpotAmountText: string;
  tickerLeftLabel: string;
  tickerRightPrimary: string;
  tickerRightSecondary: string;
  winnersTitle: string;
  winnersTotalPrizeLabel: string;
  winnersMaxWinLabel: string;
  winnersFooterNote: string;
  winnersPosterImage: string;
}

export interface NotificationFeedItemConfig {
  id: string;
  badge: string;
  title: string;
  time: string;
  content: string;
  actionText?: string;
  actionType?: 'none' | 'deposit' | 'fortune_tiger' | 'fortune_gems_3' | 'plinko' | 'spin';
  isActive: boolean;
}

export interface ExtrasFeatureConfig {
  welcomeBonusAmount: number;
  welcomeBonusVipPoints: number;
  supportActive?: boolean;
  supportAgentName: string;
  supportTitle: string;
  supportResponseTimeLabel: string;
  supportWelcomeTemplate: string;
  supportQuickQuestions?: string[];
  notificationsActive?: boolean;
  footerCopyrightText: string;
  notifications: NotificationFeedItemConfig[];
}

export interface TopTickerFeatureConfig {
  isActive: boolean;
  brandLabel: string;
  watermarkText: string;
  jackpotText: string;
  jackpotAmountText: string;
  bonusText: string;
  bonusHighlightText: string;
  clickAction: 'deposit' | 'spin' | 'jackpot_spin' | 'referral';
}

export interface DynamicBannerCardConfig {
  id: string;
  image: string;
  alt: string;
  accentLabel: string;
  action:
    | 'deposit'
    | 'spin'
    | 'jackpot_spin'
    | 'referral'
    | 'vip'
    | 'aviator'
    | 'super_ace'
    | 'fortune_tiger'
    | 'fortune_gems_3'
    | 'olympus'
    | 'plinko'
    | 'roulette';
  isActive: boolean;
}

export interface DynamicStripFeatureConfig {
  isActive: boolean;
  cards: DynamicBannerCardConfig[];
}

export interface TopWinStripItemConfig {
  id: string;
  name: string;
  maskedId: string;
  amountText: string;
  gameLabel: string;
  image: string;
  isActive: boolean;
}

export interface TopWinStripFeatureConfig {
  isActive: boolean;
  badgeLabel: string;
  winners: TopWinStripItemConfig[];
}

export interface JackpotSpinSegmentConfig {
  id: string;
  label: string;
  wheelText: string;
  amount: number;
  type: 'good_luck' | 'jackpot_cash';
  color: string;
  textColor: string;
  canWin: boolean;
  angle: number;
}

export interface JackpotSpinFeatureConfig {
  isActive: boolean;
  badgeLabel: string;
  title: string;
  subtitle: string;
  modalTitle: string;
  modalSubtitle: string;
  wheelImage: string;
  minDepositRequired: number;
  cooldownHours: number;
  winVipPoints: number;
  previewPrizes: string[];
  segments: JackpotSpinSegmentConfig[];
}

export interface VipTierAdminConfig {
  tier: VIPTier;
  minPoints: number;
  nextTierPoints: number | null;
  cashback: string;
  benefits: string;
  perks: string[];
  pointsRange: string;
  withdrawalSpeed: string;
  maxWithdrawal: string;
  vipManager: string;
}

export interface VipFeatureConfig {
  isActive: boolean;
  clubTitle: string;
  clubSubtitle: string;
  earnRuleLabel: string;
  pointsPerDepositUnit: number;
  tiers: VipTierAdminConfig[];
}

export interface HeaderFooterFeatureConfig {
  brandName: string;
  brandAccent: string;
  brandTagline: string;
  supportBtnLabel: string;
  showClockInToolbar: boolean;
  showLanguageToggle: boolean;
  showPwaInstall: boolean;
  showAudioToggle: boolean;
  showThemeToggle: boolean;
  gamesSectionActive: boolean;
  gamesSectionTitle: string;
  gamesSectionSubtitle: string;
  mobileNavActive: boolean;
  mobileNavHomeLabel: string;
  mobileNavSlotsLabel: string;
  mobileNavSpinLabel: string;
  mobileNavDepositLabel: string;
  mobileNavProfileLabel: string;
  footerActive: boolean;
  paymentBadgesTitle: string;
  paymentBadges: string[];
  sslLabel: string;
  rngLabel: string;
  responsibleAgeBadge: string;
  responsibleGamingText: string;
  footerCopyrightText: string;
  termsLabel: string;
  privacyLabel: string;
  supportFooterLabel: string;
}

export type AppFeatureKey =
  | 'topTicker'
  | 'dynamicStrip'
  | 'topWinStrip'
  | 'jackpotSpin'
  | 'referral'
  | 'dailySpin'
  | 'slotShowcase'
  | 'rouletteShowcase'
  | 'banners'
  | 'jackpot'
  | 'vip'
  | 'headerFooter'
  | 'extras';

export interface AppFeaturesConfig {
  topTicker: TopTickerFeatureConfig;
  dynamicStrip: DynamicStripFeatureConfig;
  topWinStrip: TopWinStripFeatureConfig;
  jackpotSpin: JackpotSpinFeatureConfig;
  referral: ReferralFeatureConfig;
  dailySpin: DailySpinFeatureConfig;
  slotShowcase: SlotShowcaseFeatureConfig;
  rouletteShowcase: RouletteShowcaseFeatureConfig;
  banners: BannersFeatureConfig;
  jackpot: JackpotFeatureConfig;
  vip: VipFeatureConfig;
  headerFooter: HeaderFooterFeatureConfig;
  extras: ExtrasFeatureConfig;
}

