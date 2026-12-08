import {
  DEFAULT_APP_FEATURES_CONFIG,
  DEFAULT_BANNERS_CONFIG,
  DEFAULT_DAILY_SPIN_CONFIG,
  DEFAULT_DYNAMIC_STRIP_CONFIG,
  DEFAULT_EXTRAS_CONFIG,
  DEFAULT_HEADER_FOOTER_CONFIG,
  DEFAULT_JACKPOT_CONFIG,
  DEFAULT_JACKPOT_SPIN_CONFIG,
  DEFAULT_REFERRAL_CONFIG,
  DEFAULT_ROULETTE_SHOWCASE_CONFIG,
  DEFAULT_SLOT_SHOWCASE_CONFIG,
  DEFAULT_TOP_TICKER_CONFIG,
  DEFAULT_TOP_WIN_STRIP_CONFIG,
  DEFAULT_VIP_CONFIG,
} from '../data/featureDefaults.ts';
import type {
  AppFeatureKey,
  AppFeaturesConfig,
  BannersFeatureConfig,
  DailySpinFeatureConfig,
  DailySpinSegmentConfig,
  DynamicBannerCardConfig,
  DynamicStripFeatureConfig,
  ExtrasFeatureConfig,
  HeaderFooterFeatureConfig,
  HeroSlideConfig,
  JackpotFeatureConfig,
  JackpotSpinFeatureConfig,
  JackpotSpinSegmentConfig,
  NotificationFeedItemConfig,
  PromoSlideConfig,
  ReferralFeatureConfig,
  ReferralTierConfig,
  RoulettePictureCardConfig,
  RouletteShowcaseFeatureConfig,
  SlotPhotoBoardConfig,
  SlotPictureCardConfig,
  SlotShowcaseFeatureConfig,
  TopTickerFeatureConfig,
  TopWinStripFeatureConfig,
  TopWinStripItemConfig,
  VIPTier,
  VipFeatureConfig,
  VipTierAdminConfig,
} from '../types.ts';
import {
  getAppConfig,
  isValidProductImageUrl,
  setAppConfig,
  updateAppSection,
} from './products.ts';

const FEATURE_KEYS: AppFeatureKey[] = [
  'topTicker',
  'dynamicStrip',
  'topWinStrip',
  'jackpotSpin',
  'referral',
  'dailySpin',
  'slotShowcase',
  'rouletteShowcase',
  'banners',
  'jackpot',
  'vip',
  'headerFooter',
  'extras',
];

const FEATURE_STORAGE_KEY: Record<AppFeatureKey, string> = {
  topTicker: 'feature_top_ticker',
  dynamicStrip: 'feature_dynamic_strip',
  topWinStrip: 'feature_top_win_strip',
  jackpotSpin: 'feature_jackpot_spin',
  referral: 'feature_referral',
  dailySpin: 'feature_daily_spin',
  slotShowcase: 'feature_slot_showcase',
  rouletteShowcase: 'feature_roulette_showcase',
  banners: 'feature_banners',
  jackpot: 'feature_jackpot',
  vip: 'feature_vip',
  headerFooter: 'feature_header_footer',
  extras: 'feature_extras',
};

export function isValidFeatureKey(raw: string): raw is AppFeatureKey {
  return FEATURE_KEYS.includes(raw as AppFeatureKey);
}

function cleanStr(val: unknown, fallback: string, maxLen = 200): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanImage(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  if (!isValidProductImageUrl(trimmed)) {
    throw new Error('INVALID_IMAGE_URL');
  }
  return trimmed;
}

function cleanHexColor(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : fallback;
}

function cleanSlugId(val: unknown, fallbackPrefix: string, index: number): string {
  if (typeof val === 'string' && val.trim()) {
    const cleaned = val
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
    if (cleaned) return cleaned;
  }
  return `${fallbackPrefix}-${Date.now().toString(36)}-${index}`;
}

export function sanitizeTopTickerConfig(input: any): TopTickerFeatureConfig {
  const def = DEFAULT_TOP_TICKER_CONFIG;
  const validActions = new Set(['deposit', 'spin', 'jackpot_spin', 'referral']);
  const clickAction = validActions.has(String(input?.clickAction))
    ? (String(input.clickAction) as TopTickerFeatureConfig['clickAction'])
    : def.clickAction;

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    brandLabel: cleanStr(input?.brandLabel, def.brandLabel, 40),
    watermarkText: cleanStr(input?.watermarkText, def.watermarkText, 40),
    jackpotText: cleanStr(input?.jackpotText, def.jackpotText, 100),
    jackpotAmountText: cleanStr(input?.jackpotAmountText, def.jackpotAmountText, 60),
    bonusText: cleanStr(input?.bonusText, def.bonusText, 100),
    bonusHighlightText: cleanStr(input?.bonusHighlightText, def.bonusHighlightText, 80),
    clickAction,
  };
}

export function sanitizeDynamicStripConfig(input: any): DynamicStripFeatureConfig {
  const def = DEFAULT_DYNAMIC_STRIP_CONFIG;
  const validActions = new Set([
    'deposit',
    'spin',
    'jackpot_spin',
    'referral',
    'vip',
    'aviator',
    'super_ace',
    'fortune_tiger',
    'fortune_gems_3',
    'olympus',
    'plinko',
    'roulette',
  ]);
  const rawCards = Array.isArray(input?.cards) ? input.cards.slice(0, 30) : def.cards;

  const cards: DynamicBannerCardConfig[] = rawCards
    .map((c: any, idx: number) => {
      const accentLabel = cleanStr(c?.accentLabel, '', 60);
      if (!accentLabel) return null;
      const action = validActions.has(String(c?.action))
        ? (String(c.action) as DynamicBannerCardConfig['action'])
        : 'deposit';
      return {
        id: cleanSlugId(c?.id, 'dcard', idx),
        image: cleanImage(c?.image, '/assets/aistudio/Babu22_Jackpot_edcde97b.png'),
        alt: cleanStr(c?.alt, accentLabel, 140),
        accentLabel,
        action,
        isActive: c?.isActive !== undefined ? Boolean(c.isActive) : true,
      };
    })
    .filter(Boolean) as DynamicBannerCardConfig[];

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    cards: cards.length > 0 ? cards : def.cards,
  };
}

export function sanitizeTopWinStripConfig(input: any): TopWinStripFeatureConfig {
  const def = DEFAULT_TOP_WIN_STRIP_CONFIG;
  const rawWinners = Array.isArray(input?.winners) ? input.winners.slice(0, 50) : def.winners;

  const winners: TopWinStripItemConfig[] = rawWinners
    .map((w: any, idx: number) => {
      const name = cleanStr(w?.name, '', 80);
      if (!name) return null;
      return {
        id: cleanSlugId(w?.id, 'win', idx),
        name,
        maskedId: cleanStr(w?.maskedId, `u***${10 + idx}`, 30),
        amountText: cleanStr(w?.amountText, '৳ ১,০০,০০০', 40),
        gameLabel: cleanStr(w?.gameLabel, 'Jackpot 777', 50),
        image: cleanImage(w?.image, '/assets/aistudio/Babu22_Jackpot_edcde97b.png'),
        isActive: w?.isActive !== undefined ? Boolean(w.isActive) : true,
      };
    })
    .filter(Boolean) as TopWinStripItemConfig[];

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    badgeLabel: cleanStr(input?.badgeLabel, def.badgeLabel, 40),
    winners: winners.length > 0 ? winners : def.winners,
  };
}

export function sanitizeJackpotSpinConfig(input: any): JackpotSpinFeatureConfig {
  const def = DEFAULT_JACKPOT_SPIN_CONFIG;
  const validTypes = new Set(['good_luck', 'jackpot_cash']);
  const rawSegments =
    Array.isArray(input?.segments) && input.segments.length >= 2
      ? input.segments.slice(0, 20)
      : def.segments;

  const segments: JackpotSpinSegmentConfig[] = rawSegments.map((s: any, idx: number) => {
    const type = validTypes.has(String(s?.type))
      ? (String(s.type) as JackpotSpinSegmentConfig['type'])
      : 'good_luck';
    const amount =
      type === 'good_luck' ? 0 : Math.round(cleanNum(s?.amount, 300, 0, 10000000));
    return {
      id: cleanSlugId(s?.id, 'jp', idx),
      label: cleanStr(s?.label, `প্রাইজ ${idx + 1}`, 60),
      wheelText: cleanStr(s?.wheelText, cleanStr(s?.label, `৳${amount}`, 24), 24),
      amount,
      type,
      color: cleanHexColor(s?.color, '#1d4ed8'),
      textColor: cleanHexColor(s?.textColor, '#ffffff'),
      canWin: s?.canWin !== undefined ? Boolean(s.canWin) : type === 'good_luck' || amount <= 1000,
      angle: Math.round(cleanNum(s?.angle, 30, 8, 120)),
    };
  });

  if (!segments.some((s) => s.canWin)) {
    segments[0].canWin = true;
  }

  const rawPrizes = Array.isArray(input?.previewPrizes)
    ? input.previewPrizes
        .map((p: unknown) => cleanStr(p, '', 30))
        .filter(Boolean)
        .slice(0, 12)
    : def.previewPrizes;

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    badgeLabel: cleanStr(input?.badgeLabel, def.badgeLabel, 40),
    title: cleanStr(input?.title, def.title, 100),
    subtitle: cleanStr(input?.subtitle, def.subtitle, 240),
    modalTitle: cleanStr(input?.modalTitle, def.modalTitle, 100),
    modalSubtitle: cleanStr(input?.modalSubtitle, def.modalSubtitle, 240),
    wheelImage: cleanImage(input?.wheelImage, def.wheelImage),
    minDepositRequired: Math.round(
      cleanNum(input?.minDepositRequired, def.minDepositRequired, 0, 500000)
    ),
    cooldownHours: Math.round(cleanNum(input?.cooldownHours, def.cooldownHours, 1, 168)),
    winVipPoints: Math.round(cleanNum(input?.winVipPoints, def.winVipPoints, 0, 10000)),
    previewPrizes: rawPrizes.length > 0 ? rawPrizes : def.previewPrizes,
    segments,
  };
}

export function sanitizeVipConfig(input: any): VipFeatureConfig {
  const def = DEFAULT_VIP_CONFIG;
  const validTiers: VIPTier[] = ['ব্রোঞ্জ', 'সিলভার', 'গোল্ড', 'প্লাটিনাম', 'ডায়মন্ড'];
  const rawTiers = Array.isArray(input?.tiers) ? input.tiers : def.tiers;

  const tiers: VipTierAdminConfig[] = validTiers.map((tierName, idx) => {
    const defTier = def.tiers[idx];
    const match = rawTiers.find((t: any) => t?.tier === tierName) || rawTiers[idx] || defTier;
    const rawPerks = Array.isArray(match?.perks)
      ? match.perks.map((p: unknown) => cleanStr(p, '', 120)).filter(Boolean).slice(0, 8)
      : defTier.perks;
    const nextPtsRaw = match?.nextTierPoints;
    const nextTierPoints =
      nextPtsRaw === null || nextPtsRaw === '' || nextPtsRaw === undefined
        ? defTier.nextTierPoints
        : Math.round(cleanNum(nextPtsRaw, defTier.nextTierPoints ?? 1000, 10, 1000000));

    return {
      tier: tierName,
      minPoints: Math.round(cleanNum(match?.minPoints, defTier.minPoints, 0, 1000000)),
      nextTierPoints: tierName === 'ডায়মন্ড' ? null : nextTierPoints,
      cashback: cleanStr(match?.cashback, defTier.cashback, 60),
      benefits: cleanStr(match?.benefits, defTier.benefits, 140),
      perks: rawPerks.length > 0 ? rawPerks : defTier.perks,
      pointsRange: cleanStr(match?.pointsRange, defTier.pointsRange, 60),
      withdrawalSpeed: cleanStr(match?.withdrawalSpeed, defTier.withdrawalSpeed, 80),
      maxWithdrawal: cleanStr(match?.maxWithdrawal, defTier.maxWithdrawal, 80),
      vipManager: cleanStr(match?.vipManager, defTier.vipManager, 80),
    };
  });

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    clubTitle: cleanStr(input?.clubTitle, def.clubTitle, 100),
    clubSubtitle: cleanStr(input?.clubSubtitle, def.clubSubtitle, 240),
    earnRuleLabel: cleanStr(input?.earnRuleLabel, def.earnRuleLabel, 140),
    pointsPerDepositUnit: Math.round(
      cleanNum(input?.pointsPerDepositUnit, def.pointsPerDepositUnit, 1, 10000)
    ),
    tiers,
  };
}

export function sanitizeHeaderFooterConfig(input: any): HeaderFooterFeatureConfig {
  const def = DEFAULT_HEADER_FOOTER_CONFIG;
  const rawBadges = Array.isArray(input?.paymentBadges)
    ? input.paymentBadges.map((b: unknown) => cleanStr(b, '', 40)).filter(Boolean).slice(0, 12)
    : def.paymentBadges;

  return {
    brandName: cleanStr(input?.brandName, def.brandName, 30),
    brandAccent: cleanStr(input?.brandAccent, def.brandAccent, 20),
    brandTagline: cleanStr(input?.brandTagline, def.brandTagline, 80),
    supportBtnLabel: cleanStr(input?.supportBtnLabel, def.supportBtnLabel, 40),
    showClockInToolbar:
      input?.showClockInToolbar !== undefined
        ? Boolean(input.showClockInToolbar)
        : def.showClockInToolbar,
    showLanguageToggle:
      input?.showLanguageToggle !== undefined
        ? Boolean(input.showLanguageToggle)
        : def.showLanguageToggle,
    showPwaInstall:
      input?.showPwaInstall !== undefined ? Boolean(input.showPwaInstall) : def.showPwaInstall,
    showAudioToggle:
      input?.showAudioToggle !== undefined ? Boolean(input.showAudioToggle) : def.showAudioToggle,
    showThemeToggle:
      input?.showThemeToggle !== undefined ? Boolean(input.showThemeToggle) : def.showThemeToggle,
    gamesSectionActive:
      input?.gamesSectionActive !== undefined
        ? Boolean(input.gamesSectionActive)
        : def.gamesSectionActive,
    gamesSectionTitle: cleanStr(input?.gamesSectionTitle, def.gamesSectionTitle, 100),
    gamesSectionSubtitle: cleanStr(input?.gamesSectionSubtitle, def.gamesSectionSubtitle, 140),
    mobileNavActive:
      input?.mobileNavActive !== undefined ? Boolean(input.mobileNavActive) : def.mobileNavActive,
    mobileNavHomeLabel: cleanStr(input?.mobileNavHomeLabel, def.mobileNavHomeLabel, 30),
    mobileNavSlotsLabel: cleanStr(input?.mobileNavSlotsLabel, def.mobileNavSlotsLabel, 30),
    mobileNavSpinLabel: cleanStr(input?.mobileNavSpinLabel, def.mobileNavSpinLabel, 30),
    mobileNavDepositLabel: cleanStr(input?.mobileNavDepositLabel, def.mobileNavDepositLabel, 30),
    mobileNavProfileLabel: cleanStr(input?.mobileNavProfileLabel, def.mobileNavProfileLabel, 30),
    footerActive: input?.footerActive !== undefined ? Boolean(input.footerActive) : def.footerActive,
    paymentBadgesTitle: cleanStr(input?.paymentBadgesTitle, def.paymentBadgesTitle, 80),
    paymentBadges: rawBadges.length > 0 ? rawBadges : def.paymentBadges,
    sslLabel: cleanStr(input?.sslLabel, def.sslLabel, 60),
    rngLabel: cleanStr(input?.rngLabel, def.rngLabel, 60),
    responsibleAgeBadge: cleanStr(input?.responsibleAgeBadge, def.responsibleAgeBadge, 16),
    responsibleGamingText: cleanStr(input?.responsibleGamingText, def.responsibleGamingText, 300),
    footerCopyrightText: cleanStr(input?.footerCopyrightText, def.footerCopyrightText, 120),
    termsLabel: cleanStr(input?.termsLabel, def.termsLabel, 40),
    privacyLabel: cleanStr(input?.privacyLabel, def.privacyLabel, 40),
    supportFooterLabel: cleanStr(input?.supportFooterLabel, def.supportFooterLabel, 40),
  };
}

export function sanitizeReferralConfig(input: any): ReferralFeatureConfig {
  const def = DEFAULT_REFERRAL_CONFIG;
  const rawTiers = Array.isArray(input?.tiers) ? input.tiers.slice(0, 5) : def.tiers;
  const tiers: ReferralTierConfig[] = rawTiers
    .map((t: any, idx: number) => ({
      rangeLabel: cleanStr(t?.rangeLabel, def.tiers[idx]?.rangeLabel || `ধাপ ${idx + 1}`, 40),
      percent: Math.round(cleanNum(t?.percent, def.tiers[idx]?.percent ?? 30, 1, 100)),
      subLabel: cleanStr(t?.subLabel, def.tiers[idx]?.subLabel || 'ডিপোজিট কমিশন', 50),
    }))
    .slice(0, 3);

  while (tiers.length < 3) {
    tiers.push(def.tiers[tiers.length]);
  }

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    title: cleanStr(input?.title, def.title, 80),
    highlightText: cleanStr(input?.highlightText, def.highlightText, 160),
    modalTitle: cleanStr(input?.modalTitle, def.modalTitle, 100),
    modalHeadline: cleanStr(input?.modalHeadline, def.modalHeadline, 140),
    modalSubtitle: cleanStr(input?.modalSubtitle, def.modalSubtitle, 300),
    image: cleanImage(input?.image, def.image),
    maxCommissionPercent: Math.round(
      cleanNum(input?.maxCommissionPercent, def.maxCommissionPercent, 1, 100)
    ),
    boxRewardAmount: Math.round(cleanNum(input?.boxRewardAmount, def.boxRewardAmount, 50, 500000)),
    targetReferrals: Math.round(cleanNum(input?.targetReferrals, def.targetReferrals, 1, 100)),
    tiers,
  };
}

export function sanitizeDailySpinConfig(input: any): DailySpinFeatureConfig {
  const def = DEFAULT_DAILY_SPIN_CONFIG;
  const validTypes = new Set(['good_luck', 'cash', 'free_game', 'jackpot_500']);
  const rawSegments =
    Array.isArray(input?.segments) && input.segments.length >= 2
      ? input.segments.slice(0, 16)
      : def.segments;

  const segments: DailySpinSegmentConfig[] = rawSegments.map((s: any, idx: number) => {
    const type = validTypes.has(String(s?.type))
      ? (String(s.type) as DailySpinSegmentConfig['type'])
      : 'good_luck';
    const amount =
      type === 'good_luck' ? 0 : Math.round(cleanNum(s?.amount, 10, 0, 100000));
    return {
      id: cleanSlugId(s?.id, 'seg', idx),
      label: cleanStr(s?.label, `বক্স ${idx + 1}`, 40),
      wheelText: cleanStr(s?.wheelText, cleanStr(s?.label, `Box ${idx + 1}`, 24), 24),
      amount,
      type,
      angle: Math.round(cleanNum(s?.angle, 40, 10, 120)),
      color: cleanHexColor(s?.color, '#1e293b'),
      textColor: cleanHexColor(s?.textColor, '#ffffff'),
      canWin: s?.canWin !== undefined ? Boolean(s.canWin) : type !== 'jackpot_500',
      isSmallBox: Boolean(s?.isSmallBox),
    };
  });

  if (!segments.some((s) => s.canWin)) {
    segments[0].canWin = true;
  }

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    title: cleanStr(input?.title, def.title, 80),
    subtitle: cleanStr(input?.subtitle, def.subtitle, 160),
    modalSubtitle: cleanStr(input?.modalSubtitle, def.modalSubtitle, 200),
    image: cleanImage(input?.image, def.image),
    cooldownHours: Math.round(cleanNum(input?.cooldownHours, def.cooldownHours, 1, 168)),
    winVipPoints: Math.round(cleanNum(input?.winVipPoints, def.winVipPoints, 0, 5000)),
    segments,
  };
}

export function sanitizeSlotShowcaseConfig(input: any): SlotShowcaseFeatureConfig {
  const def = DEFAULT_SLOT_SHOWCASE_CONFIG;
  const rawItems = Array.isArray(input?.items) ? input.items.slice(0, 350) : def.items;
  const items: SlotPictureCardConfig[] = rawItems
    .map((item: any, idx: number) => {
      const title = cleanStr(item?.title, '', 100);
      if (!title) return null;
      return {
        id: cleanSlugId(item?.id, 'slot', idx),
        image: cleanImage(item?.image, '/assets/aistudio/slot_01_3a219f75.png'),
        title,
        provider: cleanStr(item?.provider, 'Spinomenal', 50),
        optionTag: cleanStr(item?.optionTag, 'Adventure Slots', 50),
        isActive: item?.isActive !== undefined ? Boolean(item.isActive) : true,
      };
    })
    .filter(Boolean) as SlotPictureCardConfig[];

  const rawBoards = Array.isArray(input?.boards) ? input.boards.slice(0, 20) : def.boards;
  const boards: SlotPhotoBoardConfig[] = rawBoards
    .map((b: any, idx: number) => {
      const titleBn = cleanStr(b?.titleBn, '', 100);
      const titleEn = cleanStr(b?.titleEn, '', 100);
      if (!titleBn && !titleEn) return null;
      return {
        id: cleanSlugId(b?.id, 'board', idx),
        image: cleanImage(b?.image, '/assets/aistudio/Screenshot_15_836b86ba.png'),
        titleEn: titleEn || titleBn,
        titleBn: titleBn || titleEn,
        subtitle: cleanStr(b?.subtitle, '', 180),
        optionTag: cleanStr(b?.optionTag, 'Crazy & Arcade', 50),
        gamesCount: cleanStr(b?.gamesCount, '১০+ গেম', 30),
        isActive: b?.isActive !== undefined ? Boolean(b.isActive) : true,
      };
    })
    .filter(Boolean) as SlotPhotoBoardConfig[];

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    kickerLabel: cleanStr(input?.kickerLabel, def.kickerLabel, 80),
    sectionTitle: cleanStr(input?.sectionTitle, def.sectionTitle, 100),
    items,
    boards,
  };
}

export function sanitizeRouletteShowcaseConfig(input: any): RouletteShowcaseFeatureConfig {
  const def = DEFAULT_ROULETTE_SHOWCASE_CONFIG;
  const rawItems = Array.isArray(input?.items) ? input.items.slice(0, 250) : def.items;
  const items: RoulettePictureCardConfig[] = rawItems
    .map((item: any, idx: number) => {
      const title = cleanStr(item?.title, '', 100);
      if (!title) return null;
      return {
        id: cleanSlugId(item?.id, 'roulette', idx),
        image: cleanImage(item?.image, '/assets/aistudio/roulette_01_d86df310.png'),
        title,
        provider: cleanStr(item?.provider, 'Evolution', 50),
        optionTag: cleanStr(item?.optionTag, 'Live VIP & Speed', 50),
        isActive: item?.isActive !== undefined ? Boolean(item.isActive) : true,
      };
    })
    .filter(Boolean) as RoulettePictureCardConfig[];

  return {
    isActive: input?.isActive !== undefined ? Boolean(input.isActive) : def.isActive,
    kickerLabel: cleanStr(input?.kickerLabel, def.kickerLabel, 80),
    sectionTitle: cleanStr(input?.sectionTitle, def.sectionTitle, 100),
    subtitleLabel: cleanStr(input?.subtitleLabel, def.subtitleLabel, 100),
    items,
  };
}

export function sanitizeBannersConfig(input: any): BannersFeatureConfig {
  const def = DEFAULT_BANNERS_CONFIG;
  const validPromoActions = new Set(['deposit', 'aviator', 'spin', 'referral']);

  const rawPromos = Array.isArray(input?.promoSlides)
    ? input.promoSlides.slice(0, 30)
    : def.promoSlides;
  const promoSlides: PromoSlideConfig[] = rawPromos
    .map((p: any, idx: number) => {
      const title = cleanStr(p?.title, '', 140);
      if (!title) return null;
      const action = validPromoActions.has(String(p?.action))
        ? (String(p.action) as PromoSlideConfig['action'])
        : 'deposit';
      return {
        id: cleanSlugId(p?.id, 'promo', idx),
        image: cleanImage(p?.image, '/assets/aistudio/Babu_22_Casino_200__Bonus_ae08448c.png'),
        title,
        action,
        isActive: p?.isActive !== undefined ? Boolean(p.isActive) : true,
      };
    })
    .filter(Boolean) as PromoSlideConfig[];

  const rawHeroes = Array.isArray(input?.heroSlides)
    ? input.heroSlides.slice(0, 40)
    : def.heroSlides;
  const heroSlides: HeroSlideConfig[] = rawHeroes
    .map((h: any, idx: number) => {
      const title = cleanStr(h?.title, '', 120);
      if (!title) return null;
      const rawCustomLogo = typeof h?.customLogo === 'string' ? h.customLogo.trim() : '';
      const customLogo = rawCustomLogo ? cleanImage(rawCustomLogo, '') : undefined;
      return {
        id: cleanSlugId(h?.id, 'hero', idx),
        badge: cleanStr(h?.badge, 'HOT GAME', 80),
        title,
        subtitle: cleanStr(h?.subtitle, '', 260),
        ctaText: cleanStr(h?.ctaText, 'এখনই খেলুন', 50),
        ctaAction: cleanStr(h?.ctaAction, 'deposit', 40),
        highlight: cleanStr(h?.highlight, 'মেগা বোনাস', 60),
        customLogo: customLogo || undefined,
        isActive: h?.isActive !== undefined ? Boolean(h.isActive) : true,
      };
    })
    .filter(Boolean) as HeroSlideConfig[];

  return {
    promoActive: input?.promoActive !== undefined ? Boolean(input.promoActive) : def.promoActive,
    heroActive: input?.heroActive !== undefined ? Boolean(input.heroActive) : def.heroActive,
    heroBackgroundImage: cleanImage(input?.heroBackgroundImage, def.heroBackgroundImage),
    promoSlides,
    heroSlides,
  };
}

export function sanitizeJackpotConfig(input: any): JackpotFeatureConfig {
  const def = DEFAULT_JACKPOT_CONFIG;
  return {
    tickerActive: input?.tickerActive !== undefined ? Boolean(input.tickerActive) : def.tickerActive,
    winnersActive:
      input?.winnersActive !== undefined ? Boolean(input.winnersActive) : def.winnersActive,
    grandJackpotAmountText: cleanStr(input?.grandJackpotAmountText, def.grandJackpotAmountText, 40),
    tickerLeftLabel: cleanStr(input?.tickerLeftLabel, def.tickerLeftLabel, 60),
    tickerRightPrimary: cleanStr(input?.tickerRightPrimary, def.tickerRightPrimary, 80),
    tickerRightSecondary: cleanStr(input?.tickerRightSecondary, def.tickerRightSecondary, 80),
    winnersTitle: cleanStr(input?.winnersTitle, def.winnersTitle, 90),
    winnersTotalPrizeLabel: cleanStr(input?.winnersTotalPrizeLabel, def.winnersTotalPrizeLabel, 60),
    winnersMaxWinLabel: cleanStr(input?.winnersMaxWinLabel, def.winnersMaxWinLabel, 60),
    winnersFooterNote: cleanStr(input?.winnersFooterNote, def.winnersFooterNote, 90),
    winnersPosterImage: cleanImage(input?.winnersPosterImage, def.winnersPosterImage),
  };
}

export function sanitizeExtrasConfig(input: any): ExtrasFeatureConfig {
  const def = DEFAULT_EXTRAS_CONFIG;
  const validActions = new Set([
    'none',
    'deposit',
    'fortune_tiger',
    'fortune_gems_3',
    'plinko',
    'spin',
  ]);
  const rawNotifs = Array.isArray(input?.notifications)
    ? input.notifications.slice(0, 25)
    : def.notifications;

  const notifications: NotificationFeedItemConfig[] = rawNotifs
    .map((n: any, idx: number) => {
      const title = cleanStr(n?.title, '', 140);
      if (!title) return null;
      const actionType = validActions.has(String(n?.actionType))
        ? (String(n.actionType) as NotificationFeedItemConfig['actionType'])
        : 'none';
      return {
        id: cleanSlugId(n?.id, 'notif', idx),
        badge: cleanStr(n?.badge, 'NEW', 24),
        title,
        time: cleanStr(n?.time, 'এখনই', 40),
        content: cleanStr(n?.content, '', 400),
        actionText:
          actionType !== 'none' ? cleanStr(n?.actionText, 'এখনই দেখুন', 40) : undefined,
        actionType,
        isActive: n?.isActive !== undefined ? Boolean(n.isActive) : true,
      };
    })
    .filter(Boolean) as NotificationFeedItemConfig[];

  const rawQuestions = Array.isArray(input?.supportQuickQuestions)
    ? input.supportQuickQuestions
        .map((q: unknown) => cleanStr(q, '', 140))
        .filter(Boolean)
        .slice(0, 10)
    : def.supportQuickQuestions || [];

  return {
    welcomeBonusAmount: Math.round(
      cleanNum(input?.welcomeBonusAmount, def.welcomeBonusAmount, 0, 100000)
    ),
    welcomeBonusVipPoints: Math.round(
      cleanNum(input?.welcomeBonusVipPoints, def.welcomeBonusVipPoints, 0, 10000)
    ),
    supportActive:
      input?.supportActive !== undefined
        ? Boolean(input.supportActive)
        : def.supportActive ?? true,
    supportAgentName: cleanStr(input?.supportAgentName, def.supportAgentName, 40),
    supportTitle: cleanStr(input?.supportTitle, def.supportTitle, 60),
    supportResponseTimeLabel: cleanStr(
      input?.supportResponseTimeLabel,
      def.supportResponseTimeLabel,
      60
    ),
    supportWelcomeTemplate: cleanStr(
      input?.supportWelcomeTemplate,
      def.supportWelcomeTemplate,
      240
    ),
    supportQuickQuestions:
      rawQuestions.length > 0 ? rawQuestions : def.supportQuickQuestions || [],
    notificationsActive:
      input?.notificationsActive !== undefined
        ? Boolean(input.notificationsActive)
        : def.notificationsActive ?? true,
    footerCopyrightText: cleanStr(input?.footerCopyrightText, def.footerCopyrightText, 120),
    notifications,
  };
}

function sanitizeByKey<K extends AppFeatureKey>(key: K, raw: any): AppFeaturesConfig[K] {
  switch (key) {
    case 'topTicker':
      return sanitizeTopTickerConfig(raw) as AppFeaturesConfig[K];
    case 'dynamicStrip':
      return sanitizeDynamicStripConfig(raw) as AppFeaturesConfig[K];
    case 'topWinStrip':
      return sanitizeTopWinStripConfig(raw) as AppFeaturesConfig[K];
    case 'jackpotSpin':
      return sanitizeJackpotSpinConfig(raw) as AppFeaturesConfig[K];
    case 'referral':
      return sanitizeReferralConfig(raw) as AppFeaturesConfig[K];
    case 'dailySpin':
      return sanitizeDailySpinConfig(raw) as AppFeaturesConfig[K];
    case 'slotShowcase':
      return sanitizeSlotShowcaseConfig(raw) as AppFeaturesConfig[K];
    case 'rouletteShowcase':
      return sanitizeRouletteShowcaseConfig(raw) as AppFeaturesConfig[K];
    case 'banners':
      return sanitizeBannersConfig(raw) as AppFeaturesConfig[K];
    case 'jackpot':
      return sanitizeJackpotConfig(raw) as AppFeaturesConfig[K];
    case 'vip':
      return sanitizeVipConfig(raw) as AppFeaturesConfig[K];
    case 'headerFooter':
      return sanitizeHeaderFooterConfig(raw) as AppFeaturesConfig[K];
    case 'extras':
      return sanitizeExtrasConfig(raw) as AppFeaturesConfig[K];
  }
}

export async function getFeatureConfig<K extends AppFeatureKey>(
  key: K
): Promise<AppFeaturesConfig[K]> {
  const storageKey = FEATURE_STORAGE_KEY[key];
  try {
    const raw = await getAppConfig(storageKey);
    if (!raw) {
      const def = DEFAULT_APP_FEATURES_CONFIG[key];
      await setAppConfig(storageKey, JSON.stringify(def));
      return def;
    }
    const parsed = JSON.parse(raw);
    return sanitizeByKey(key, parsed);
  } catch {
    return DEFAULT_APP_FEATURES_CONFIG[key];
  }
}

export async function getAllFeatureConfigs(): Promise<AppFeaturesConfig> {
  const [
    topTicker,
    dynamicStrip,
    topWinStrip,
    jackpotSpin,
    referral,
    dailySpin,
    slotShowcase,
    rouletteShowcase,
    banners,
    jackpot,
    vip,
    headerFooter,
    extras,
  ] = await Promise.all([
    getFeatureConfig('topTicker'),
    getFeatureConfig('dynamicStrip'),
    getFeatureConfig('topWinStrip'),
    getFeatureConfig('jackpotSpin'),
    getFeatureConfig('referral'),
    getFeatureConfig('dailySpin'),
    getFeatureConfig('slotShowcase'),
    getFeatureConfig('rouletteShowcase'),
    getFeatureConfig('banners'),
    getFeatureConfig('jackpot'),
    getFeatureConfig('vip'),
    getFeatureConfig('headerFooter'),
    getFeatureConfig('extras'),
  ]);

  return {
    topTicker,
    dynamicStrip,
    topWinStrip,
    jackpotSpin,
    referral,
    dailySpin,
    slotShowcase,
    rouletteShowcase,
    banners,
    jackpot,
    vip,
    headerFooter,
    extras,
  };
}

async function syncSectionTogglesForFeature(
  key: AppFeatureKey,
  value: AppFeaturesConfig[AppFeatureKey]
): Promise<void> {
  try {
    if (key === 'topTicker') {
      await updateAppSection('top_ticker', { isActive: (value as TopTickerFeatureConfig).isActive });
    } else if (key === 'dynamicStrip') {
      await updateAppSection('dynamic_strip', {
        isActive: (value as DynamicStripFeatureConfig).isActive,
      });
    } else if (key === 'topWinStrip') {
      await updateAppSection('top_win_strip', {
        isActive: (value as TopWinStripFeatureConfig).isActive,
      });
    } else if (key === 'jackpotSpin') {
      await updateAppSection('jackpot_spin', {
        isActive: (value as JackpotSpinFeatureConfig).isActive,
      });
    } else if (key === 'referral') {
      await updateAppSection('referral_box', { isActive: (value as ReferralFeatureConfig).isActive });
    } else if (key === 'dailySpin') {
      await updateAppSection('daily_spin', { isActive: (value as DailySpinFeatureConfig).isActive });
    } else if (key === 'slotShowcase') {
      await updateAppSection('slot_showcase', {
        isActive: (value as SlotShowcaseFeatureConfig).isActive,
      });
    } else if (key === 'rouletteShowcase') {
      await updateAppSection('roulette_showcase', {
        isActive: (value as RouletteShowcaseFeatureConfig).isActive,
      });
    } else if (key === 'banners') {
      const b = value as BannersFeatureConfig;
      await Promise.all([
        updateAppSection('promo_carousel', { isActive: b.promoActive }),
        updateAppSection('hero_banner', { isActive: b.heroActive }),
      ]);
    } else if (key === 'jackpot') {
      const j = value as JackpotFeatureConfig;
      await Promise.all([
        updateAppSection('grand_jackpot_ticker', { isActive: j.tickerActive }),
        updateAppSection('jackpot_winners', { isActive: j.winnersActive }),
      ]);
    } else if (key === 'headerFooter') {
      const hf = value as HeaderFooterFeatureConfig;
      await Promise.all([
        updateAppSection('games_catalog', { isActive: hf.gamesSectionActive }),
        updateAppSection('footer_section', { isActive: hf.footerActive }),
      ]);
    }
  } catch (err) {
    console.warn('[Feature->Section Sync Notice]:', err);
  }
}

export async function saveFeatureConfig<K extends AppFeatureKey>(
  key: K,
  payload: unknown
): Promise<AppFeaturesConfig[K]> {
  const sanitized = sanitizeByKey(key, payload);
  await setAppConfig(FEATURE_STORAGE_KEY[key], JSON.stringify(sanitized));
  await syncSectionTogglesForFeature(key, sanitized);
  return sanitized;
}

export async function restoreDefaultFeatureConfig<K extends AppFeatureKey>(
  key: K
): Promise<AppFeaturesConfig[K]> {
  const def = DEFAULT_APP_FEATURES_CONFIG[key];
  await setAppConfig(FEATURE_STORAGE_KEY[key], JSON.stringify(def));
  await syncSectionTogglesForFeature(key, def);
  return def;
}

/**
 * Keeps feature `isActive` flags aligned when toggled from `/api/admin/panel/sections/:id`.
 */
export async function syncFeatureFlagFromSection(
  sectionId: string,
  isActive: boolean
): Promise<void> {
  if (sectionId === 'top_ticker') {
    const cur = await getFeatureConfig('topTicker');
    await setAppConfig(FEATURE_STORAGE_KEY.topTicker, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'dynamic_strip') {
    const cur = await getFeatureConfig('dynamicStrip');
    await setAppConfig(FEATURE_STORAGE_KEY.dynamicStrip, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'top_win_strip') {
    const cur = await getFeatureConfig('topWinStrip');
    await setAppConfig(FEATURE_STORAGE_KEY.topWinStrip, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'jackpot_spin') {
    const cur = await getFeatureConfig('jackpotSpin');
    await setAppConfig(FEATURE_STORAGE_KEY.jackpotSpin, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'referral_box') {
    const cur = await getFeatureConfig('referral');
    await setAppConfig(FEATURE_STORAGE_KEY.referral, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'daily_spin') {
    const cur = await getFeatureConfig('dailySpin');
    await setAppConfig(FEATURE_STORAGE_KEY.dailySpin, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'slot_showcase') {
    const cur = await getFeatureConfig('slotShowcase');
    await setAppConfig(FEATURE_STORAGE_KEY.slotShowcase, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'roulette_showcase') {
    const cur = await getFeatureConfig('rouletteShowcase');
    await setAppConfig(FEATURE_STORAGE_KEY.rouletteShowcase, JSON.stringify({ ...cur, isActive }));
  } else if (sectionId === 'promo_carousel') {
    const cur = await getFeatureConfig('banners');
    await setAppConfig(
      FEATURE_STORAGE_KEY.banners,
      JSON.stringify({ ...cur, promoActive: isActive })
    );
  } else if (sectionId === 'hero_banner') {
    const cur = await getFeatureConfig('banners');
    await setAppConfig(
      FEATURE_STORAGE_KEY.banners,
      JSON.stringify({ ...cur, heroActive: isActive })
    );
  } else if (sectionId === 'grand_jackpot_ticker') {
    const cur = await getFeatureConfig('jackpot');
    await setAppConfig(
      FEATURE_STORAGE_KEY.jackpot,
      JSON.stringify({ ...cur, tickerActive: isActive })
    );
  } else if (sectionId === 'jackpot_winners') {
    const cur = await getFeatureConfig('jackpot');
    await setAppConfig(
      FEATURE_STORAGE_KEY.jackpot,
      JSON.stringify({ ...cur, winnersActive: isActive })
    );
  } else if (sectionId === 'games_catalog') {
    const cur = await getFeatureConfig('headerFooter');
    await setAppConfig(
      FEATURE_STORAGE_KEY.headerFooter,
      JSON.stringify({ ...cur, gamesSectionActive: isActive })
    );
  } else if (sectionId === 'footer_section') {
    const cur = await getFeatureConfig('headerFooter');
    await setAppConfig(
      FEATURE_STORAGE_KEY.headerFooter,
      JSON.stringify({ ...cur, footerActive: isActive })
    );
  }
}
