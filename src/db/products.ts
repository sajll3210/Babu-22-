import { asc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { appConfigs, products } from './schema.ts';
import { GAMES_CATALOG } from '../data/games.ts';
import type {
  AppCategoryItem,
  AppSectionConfig,
  GameCategory,
  GameItem,
  GameProvider,
} from '../types.ts';

const CATALOG_SEEDED_KEY = 'catalog_seeded';
const PAYMENT_SETTINGS_KEY = 'payment_settings';
const ADMIN_PASSCODE_HASH_KEY = 'admin_passcode_hash';
const APP_CATEGORIES_KEY = 'app_categories';
const APP_SECTIONS_KEY = 'app_sections';

export const DEFAULT_APP_CATEGORIES: AppCategoryItem[] = [
  { id: 'all', labelBn: 'সব গেম', iconName: 'Grid', isActive: true, isSystem: true, sortOrder: 0 },
  { id: 'popular', labelBn: 'জনপ্রিয়', iconName: 'Flame', isActive: true, isSystem: true, sortOrder: 1 },
  { id: 'live', labelBn: 'লাইভ ক্যাসিনো', iconName: 'Radio', isActive: true, isSystem: true, sortOrder: 2 },
  { id: 'game_show', labelBn: 'গেম শো', iconName: 'Sparkles', isActive: true, isSystem: true, sortOrder: 3 },
  { id: 'baccarat', labelBn: 'ব্যাকারাত', iconName: 'Layers', isActive: true, isSystem: true, sortOrder: 4 },
  { id: 'roulette', labelBn: 'রুলেট', iconName: 'Disc', isActive: true, isSystem: true, sortOrder: 5 },
  { id: 'dice', labelBn: 'ডাইস / সিক বো', iconName: 'Dice5', isActive: true, isSystem: true, sortOrder: 6 },
  { id: 'crash', labelBn: 'ক্র্যাশ / এভিয়েটর', iconName: 'Plane', isActive: true, isSystem: true, sortOrder: 7 },
  { id: 'slots', labelBn: 'স্লটস', iconName: 'Coins', isActive: true, isSystem: true, sortOrder: 8 },
  { id: 'mines', labelBn: 'মাইনস', iconName: 'Bomb', isActive: true, isSystem: true, sortOrder: 9 },
  { id: 'table', labelBn: 'টেবিল গেমস', iconName: 'Grid', isActive: true, isSystem: true, sortOrder: 10 },
];

export const DEFAULT_APP_SECTIONS: AppSectionConfig[] = [
  {
    id: 'top_ticker',
    labelBn: 'টপ রানিং জ্যাকপট ও ৫০০% বোনাস টিকার',
    description: 'সবচেয়ে উপরের ০.৫ ইঞ্চি রানিং বোনাস ও জ্যাকপট টিকার বার',
    isActive: true,
  },
  {
    id: 'dynamic_strip',
    labelBn: 'ডায়নামিক জ্যাকপট ও ৭৭৭ কার্ড স্ট্রিপ',
    description: 'রানিং অ্যানিমেটেড জ্যাকপট ও ৭৭৭ কয়েন কার্ড ব্যানার স্ট্রিপ',
    isActive: true,
  },
  {
    id: 'top_win_strip',
    labelBn: 'টপ লাইভ জ্যাকপট উইন লিস্ট স্ট্রিপ',
    description: '২-সারির লাইভ লাকি বিজয়ী ও পুরস্কার প্রদর্শনী বার',
    isActive: true,
  },
  {
    id: 'jackpot_spin',
    labelBn: 'জ্যাকপট মেগা হুইল স্পিন',
    description: 'সর্বনিম্ন ডিপোজিট ভিত্তিক মেগা জ্যাকপট স্পিন চাকা সেকশন',
    isActive: true,
  },
  {
    id: 'daily_spin',
    labelBn: 'দৈনিক স্পিন ব্যানার ও হুইল',
    description: 'পেজের উপরের দৈনিক স্পিন বক্স ও ২৪ ঘণ্টার টাইমার',
    isActive: true,
  },
  {
    id: 'promo_carousel',
    labelBn: 'টপ প্রোমো ও স্টোরি ক্যারোসেল',
    description: '২০০% বোনাস ও ফাস্ট ট্রান্সফার প্রোমো ব্যানার',
    isActive: true,
  },
  {
    id: 'referral_box',
    labelBn: 'রেফার বক্স (৫০% কমিশন)',
    description: 'রেফারেল লিংক শেয়ার ও কমিশন কার্ড',
    isActive: true,
  },
  {
    id: 'hero_banner',
    labelBn: 'হিরো ব্যানার স্লাইডার',
    description: 'প্রধান ক্যাসিনো হিরো স্লাইডার ব্যানার',
    isActive: true,
  },
  {
    id: 'grand_jackpot_ticker',
    labelBn: 'গ্র্যান্ড প্রাইজপুল জ্যাকপট টিকার বার',
    description: 'হিরো ব্যানারের নিচের লাইভ গ্র্যান্ড জ্যাকপট অ্যামাউন্ট বার',
    isActive: true,
  },
  {
    id: 'jackpot_winners',
    labelBn: 'জ্যাকপট উইনার্স টপ ৫০ তালিকা',
    description: 'মিডিয়াম সাইজের জ্যাকপট বিজয়ীদের পোস্টার ও তালিকা',
    isActive: true,
  },
  {
    id: 'slot_showcase',
    labelBn: 'স্লট শোকেস সেকশন',
    description: 'হোমপেজের স্লট ছবির শোকেস গ্যালারি ও বোর্ড',
    isActive: true,
  },
  {
    id: 'roulette_showcase',
    labelBn: 'রুলেট শোকেস সেকশন',
    description: 'হোমপেজের রুলেট লাইভ টেবিল গ্যালারি',
    isActive: true,
  },
  {
    id: 'games_catalog',
    labelBn: 'মূল ক্যাসিনো ও আর্কেড গেম গ্রিড',
    description: 'ক্যাটাগরি ফিল্টার ও সকল প্লেয়েবল গেম কার্ড গ্রিড',
    isActive: true,
  },
  {
    id: 'footer_section',
    labelBn: 'ফুটার ও পেমেন্ট ব্যাজ সেকশন',
    description: 'পেমেন্ট মেথড ব্যাজ, ১৮+ সতর্কতা ও কপিরাইট ফুটার',
    isActive: true,
  },
];

function sanitizeCategorySlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

const VALID_PLAYABLE_TYPES = new Set<string>([
  'aviator',
  'slots',
  'roulette',
  'mines',
  'dice',
  'interactive_live',
  'game_show',
  'baccarat',
  'sicbo',
  'babu22',
  'under7',
  'olympus',
  'big_bass',
  'starlight',
  'hades',
  'fortune_tiger',
  'fortune_gems_3',
  'plinko',
  'rodeo',
  'gunsmith',
  'cowboy_crash',
  'crown_of_anuket',
  'boom_chest',
  'cow_crash',
  'drifty',
  'elevator',
  'charge_buffalo',
  'super_ace',
]);

const VALID_BADGES = new Set<string>(['HOT', 'NEW', 'JACKPOT', 'POPULAR', 'LIVE']);

export interface AdminProductRecord {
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
  createdAt: Date;
  updatedAt: Date;
}

export function isValidProductImageUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean || clean.length > 1000) return false;
  return (
    clean.startsWith('https://') ||
    clean.startsWith('http://') ||
    clean.startsWith('/uploads/') ||
    clean.startsWith('/assets/') ||
    clean.startsWith('/src/assets/')
  );
}

function rowToGameItem(row: typeof products.$inferSelect): GameItem {
  const badge = row.badge && VALID_BADGES.has(row.badge) ? (row.badge as GameItem['badge']) : undefined;
  const category = (sanitizeCategorySlug(row.category) || 'slots') as GameCategory;
  const playableType = VALID_PLAYABLE_TYPES.has(row.playableType)
    ? (row.playableType as GameItem['playableType'])
    : 'slots';

  return {
    id: row.slug,
    titleBn: row.titleBn,
    titleEn: row.titleEn,
    category,
    provider: row.provider as GameProvider,
    image: row.image,
    badge,
    rtp: row.rtp,
    playableType,
    isLive: row.isLive,
    minBet: Number(row.minBet) || 10,
    maxMultiplier: row.maxMultiplier || '5,000x',
    studioName: row.studioName || undefined,
    dealerName: row.dealerName || undefined,
  };
}

function rowToAdminRecord(row: typeof products.$inferSelect): AdminProductRecord {
  const badge = row.badge && VALID_BADGES.has(row.badge) ? (row.badge as GameItem['badge']) : null;
  const category = (sanitizeCategorySlug(row.category) || 'slots') as GameCategory;
  const playableType = VALID_PLAYABLE_TYPES.has(row.playableType)
    ? (row.playableType as GameItem['playableType'])
    : 'slots';

  return {
    id: row.id,
    slug: row.slug,
    titleBn: row.titleBn,
    titleEn: row.titleEn,
    category,
    provider: row.provider as GameProvider,
    image: row.image,
    badge,
    rtp: row.rtp,
    playableType,
    isLive: row.isLive,
    minBet: Number(row.minBet) || 10,
    maxMultiplier: row.maxMultiplier || '5,000x',
    studioName: row.studioName || null,
    dealerName: row.dealerName || null,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getAppConfig(key: string): Promise<string | null> {
  const rows = await db
    .select()
    .from(appConfigs)
    .where(eq(appConfigs.key, key))
    .limit(1);
  return rows[0]?.value ?? null;
}

export async function setAppConfig(key: string, value: string): Promise<void> {
  const now = new Date();
  await db
    .insert(appConfigs)
    .values({ key, value, updatedAt: now })
    .onConflictDoUpdate({
      target: appConfigs.key,
      set: { value, updatedAt: now },
    });
}

export async function getAdminPasscodeHash(): Promise<string | null> {
  try {
    return await getAppConfig(ADMIN_PASSCODE_HASH_KEY);
  } catch {
    return null;
  }
}

export async function setAdminPasscodeHash(hash: string): Promise<void> {
  await setAppConfig(ADMIN_PASSCODE_HASH_KEY, hash);
}

export async function getPersistedPaymentSettings(): Promise<Record<string, any> | null> {
  try {
    const raw = await getAppConfig(PAYMENT_SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export async function savePersistedPaymentSettings(settings: Record<string, any>): Promise<void> {
  await setAppConfig(PAYMENT_SETTINGS_KEY, JSON.stringify(settings));
}

export async function seedCatalogProductsIfNeeded(): Promise<void> {
  try {
    const seededFlag = await getAppConfig(CATALOG_SEEDED_KEY);
    if (seededFlag === 'true') {
      return;
    }

    const existing = await db.select({ id: products.id }).from(products).limit(1);
    if (existing.length > 0) {
      await setAppConfig(CATALOG_SEEDED_KEY, 'true');
      return;
    }

    const seedRows = GAMES_CATALOG.map((g, idx) => ({
      slug: g.id,
      titleBn: g.titleBn,
      titleEn: g.titleEn,
      category: g.category,
      provider: g.provider,
      image: g.image,
      badge: g.badge || null,
      rtp: g.rtp || '97.0%',
      playableType: g.playableType,
      isLive: Boolean(g.isLive),
      minBet: Number(g.minBet) || 10,
      maxMultiplier: g.maxMultiplier || '5,000x',
      studioName: g.studioName || null,
      dealerName: g.dealerName || null,
      isActive: true,
      sortOrder: idx + 1,
    }));

    if (seedRows.length > 0) {
      await db.insert(products).values(seedRows).onConflictDoNothing();
    }
    await setAppConfig(CATALOG_SEEDED_KEY, 'true');
  } catch (err) {
    console.warn('[Products Seed] Notice:', err instanceof Error ? err.message : err);
  }
}

export async function getAllAppCategories(): Promise<AppCategoryItem[]> {
  try {
    const raw = await getAppConfig(APP_CATEGORIES_KEY);
    if (!raw) {
      await setAppConfig(APP_CATEGORIES_KEY, JSON.stringify(DEFAULT_APP_CATEGORIES));
      return DEFAULT_APP_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_APP_CATEGORIES;
}

export async function getActiveAppCategories(): Promise<AppCategoryItem[]> {
  const all = await getAllAppCategories();
  return all.filter((c) => c.isActive);
}

export async function saveAllAppCategories(categories: AppCategoryItem[]): Promise<AppCategoryItem[]> {
  const sorted = [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  await setAppConfig(APP_CATEGORIES_KEY, JSON.stringify(sorted));
  return sorted;
}

export async function createAppCategory(input: {
  id?: string;
  labelBn: string;
  iconName?: string;
}): Promise<AppCategoryItem> {
  const existing = await getAllAppCategories();
  const labelBn = input.labelBn.trim().slice(0, 60);
  if (!labelBn) {
    throw new Error('CATEGORY_LABEL_REQUIRED');
  }

  let slug = sanitizeCategorySlug(input.id || '');
  if (!slug) {
    const ascii = labelBn.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    slug = ascii && ascii.length >= 2 ? ascii.slice(0, 28) : `cat_${Date.now().toString(36)}`;
  }

  if (existing.some((c) => c.id === slug)) {
    throw new Error('CATEGORY_ALREADY_EXISTS');
  }

  const maxOrder = existing.reduce((m, c) => Math.max(m, c.sortOrder ?? 0), 0);
  const created: AppCategoryItem = {
    id: slug,
    labelBn,
    iconName: (input.iconName || 'Grid').trim().slice(0, 30) || 'Grid',
    isActive: true,
    isSystem: false,
    sortOrder: maxOrder + 1,
  };

  await saveAllAppCategories([...existing, created]);
  return created;
}

export async function updateAppCategory(
  id: string,
  patch: Partial<{ labelBn: string; iconName: string; isActive: boolean; sortOrder: number }>
): Promise<AppCategoryItem | null> {
  const cleanId = sanitizeCategorySlug(id);
  const all = await getAllAppCategories();
  const idx = all.findIndex((c) => c.id === cleanId);
  if (idx === -1) return null;

  const current = all[idx];
  const updated: AppCategoryItem = {
    ...current,
    labelBn:
      typeof patch.labelBn === 'string' && patch.labelBn.trim()
        ? patch.labelBn.trim().slice(0, 60)
        : current.labelBn,
    iconName:
      typeof patch.iconName === 'string' && patch.iconName.trim()
        ? patch.iconName.trim().slice(0, 30)
        : current.iconName,
    isActive:
      patch.isActive !== undefined && current.id !== 'all' ? Boolean(patch.isActive) : current.isActive,
    sortOrder:
      patch.sortOrder !== undefined && Number.isFinite(Number(patch.sortOrder))
        ? Number(patch.sortOrder)
        : current.sortOrder,
  };

  all[idx] = updated;
  await saveAllAppCategories(all);
  return updated;
}

export async function deleteAppCategory(id: string): Promise<{ deleted: AppCategoryItem; remaining: AppCategoryItem[] } | null> {
  const cleanId = sanitizeCategorySlug(id);
  if (cleanId === 'all') {
    throw new Error('CANNOT_DELETE_ALL_CATEGORY');
  }
  const all = await getAllAppCategories();
  const target = all.find((c) => c.id === cleanId);
  if (!target) return null;

  const remaining = all.filter((c) => c.id !== cleanId);
  await saveAllAppCategories(remaining);
  return { deleted: target, remaining };
}

export async function restoreDefaultAppCategories(): Promise<AppCategoryItem[]> {
  const existing = await getAllAppCategories();
  const map = new Map<string, AppCategoryItem>();
  for (const c of DEFAULT_APP_CATEGORIES) {
    map.set(c.id, c);
  }
  for (const c of existing) {
    map.set(c.id, c);
  }
  return await saveAllAppCategories(Array.from(map.values()));
}

export async function getAllAppSections(): Promise<AppSectionConfig[]> {
  try {
    const raw = await getAppConfig(APP_SECTIONS_KEY);
    if (!raw) {
      await setAppConfig(APP_SECTIONS_KEY, JSON.stringify(DEFAULT_APP_SECTIONS));
      return DEFAULT_APP_SECTIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const byId = new Map<string, AppSectionConfig>(parsed.map((s: AppSectionConfig) => [s.id, s]));
      return DEFAULT_APP_SECTIONS.map((def) => byId.get(def.id) || def);
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_APP_SECTIONS;
}

export async function updateAppSection(
  id: string,
  patch: Partial<{ isActive: boolean; labelBn: string }>
): Promise<AppSectionConfig | null> {
  const all = await getAllAppSections();
  const idx = all.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  const current = all[idx];
  const updated: AppSectionConfig = {
    ...current,
    isActive: patch.isActive !== undefined ? Boolean(patch.isActive) : current.isActive,
    labelBn:
      typeof patch.labelBn === 'string' && patch.labelBn.trim()
        ? patch.labelBn.trim().slice(0, 80)
        : current.labelBn,
  };
  all[idx] = updated;
  await setAppConfig(APP_SECTIONS_KEY, JSON.stringify(all));
  return updated;
}

export async function listActiveProducts(): Promise<GameItem[]> {
  try {
    await seedCatalogProductsIfNeeded();
    const [rows, allCategories] = await Promise.all([
      db
        .select()
        .from(products)
        .where(eq(products.isActive, true))
        .orderBy(asc(products.sortOrder), asc(products.id)),
      getAllAppCategories(),
    ]);

    const categoryMap = new Map(allCategories.map((c) => [c.id, c.isActive]));
    return rows
      .filter((r) => {
        const slug = sanitizeCategorySlug(r.category) || 'slots';
        // If category exists in config and is turned off, hide its products from public view
        if (categoryMap.has(slug)) {
          return categoryMap.get(slug) === true;
        }
        // If a category was explicitly deleted from app_categories, keep hidden unless re-added
        return false;
      })
      .map(rowToGameItem);
  } catch (err) {
    console.error('[Products] Falling back to static catalog:', err);
    return GAMES_CATALOG;
  }
}

export async function listAllProductsAdmin(): Promise<AdminProductRecord[]> {
  await seedCatalogProductsIfNeeded();
  const rows = await db
    .select()
    .from(products)
    .orderBy(asc(products.sortOrder), asc(products.id));
  return rows.map(rowToAdminRecord);
}

export interface ProductUpsertInput {
  slug?: string;
  titleBn: string;
  titleEn: string;
  category: string;
  provider: string;
  image: string;
  badge?: string | null;
  rtp?: string;
  playableType?: string;
  isLive?: boolean;
  minBet?: number;
  maxMultiplier?: string;
  studioName?: string | null;
  dealerName?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

function buildSlug(titleEn: string, customSlug?: string): string {
  const base = (customSlug || titleEn || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? (customSlug ? base : `${base}-${suffix}`) : `prod-${Date.now()}-${suffix}`;
}

export async function createProduct(input: ProductUpsertInput): Promise<AdminProductRecord> {
  await seedCatalogProductsIfNeeded();

  const titleEn = input.titleEn.trim().slice(0, 120);
  const titleBn = (input.titleBn || titleEn).trim().slice(0, 120);
  const category = sanitizeCategorySlug(input.category) || 'slots';
  const playableType = VALID_PLAYABLE_TYPES.has(input.playableType || '')
    ? String(input.playableType)
    : 'slots';
  const badge = input.badge && VALID_BADGES.has(input.badge) ? input.badge : null;
  const provider = (input.provider || 'Babu22').trim().slice(0, 60) || 'Babu22';
  const image = input.image.trim();

  if (!titleEn || !titleBn) {
    throw new Error('PRODUCT_TITLE_REQUIRED');
  }
  if (!isValidProductImageUrl(image)) {
    throw new Error('INVALID_IMAGE_URL');
  }

  const minBet = Math.max(1, Math.min(100000, Number(input.minBet) || 10));
  const rtp = (input.rtp || '97.0%').trim().slice(0, 20) || '97.0%';
  const maxMultiplier = (input.maxMultiplier || '5,000x').trim().slice(0, 30) || '5,000x';
  const slug = buildSlug(titleEn, input.slug?.trim());

  const [created] = await db
    .insert(products)
    .values({
      slug,
      titleBn,
      titleEn,
      category,
      provider,
      image,
      badge,
      rtp,
      playableType,
      isLive: Boolean(input.isLive || category === 'live' || badge === 'LIVE'),
      minBet,
      maxMultiplier,
      studioName: input.studioName?.trim().slice(0, 80) || null,
      dealerName: input.dealerName?.trim().slice(0, 80) || null,
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
      sortOrder: Number.isFinite(Number(input.sortOrder)) ? Number(input.sortOrder) : 0,
    })
    .returning();

  return rowToAdminRecord(created);
}

export async function updateProduct(
  idParam: string,
  patch: Partial<ProductUpsertInput>
): Promise<AdminProductRecord | null> {
  const existingRows = /^\d+$/.test(idParam)
    ? await db.select().from(products).where(eq(products.id, Number(idParam))).limit(1)
    : await db.select().from(products).where(eq(products.slug, idParam)).limit(1);

  const existing = existingRows[0];
  if (!existing) return null;

  const updates: Record<string, any> = {
    updatedAt: new Date(),
  };

  if (typeof patch.titleEn === 'string' && patch.titleEn.trim()) {
    updates.titleEn = patch.titleEn.trim().slice(0, 120);
  }
  if (typeof patch.titleBn === 'string' && patch.titleBn.trim()) {
    updates.titleBn = patch.titleBn.trim().slice(0, 120);
  }
  if (typeof patch.category === 'string') {
    const cleanCat = sanitizeCategorySlug(patch.category);
    if (cleanCat) {
      updates.category = cleanCat;
    }
  }
  if (typeof patch.provider === 'string' && patch.provider.trim()) {
    updates.provider = patch.provider.trim().slice(0, 60);
  }
  if (typeof patch.image === 'string') {
    if (!isValidProductImageUrl(patch.image)) {
      throw new Error('INVALID_IMAGE_URL');
    }
    updates.image = patch.image.trim();
  }
  if (patch.badge !== undefined) {
    updates.badge = patch.badge && VALID_BADGES.has(patch.badge) ? patch.badge : null;
  }
  if (typeof patch.rtp === 'string' && patch.rtp.trim()) {
    updates.rtp = patch.rtp.trim().slice(0, 20);
  }
  if (typeof patch.playableType === 'string' && VALID_PLAYABLE_TYPES.has(patch.playableType)) {
    updates.playableType = patch.playableType;
  }
  if (patch.isLive !== undefined) {
    updates.isLive = Boolean(patch.isLive);
  }
  if (patch.minBet !== undefined && Number.isFinite(Number(patch.minBet))) {
    updates.minBet = Math.max(1, Math.min(100000, Number(patch.minBet)));
  }
  if (typeof patch.maxMultiplier === 'string' && patch.maxMultiplier.trim()) {
    updates.maxMultiplier = patch.maxMultiplier.trim().slice(0, 30);
  }
  if (patch.studioName !== undefined) {
    updates.studioName = patch.studioName ? patch.studioName.trim().slice(0, 80) : null;
  }
  if (patch.dealerName !== undefined) {
    updates.dealerName = patch.dealerName ? patch.dealerName.trim().slice(0, 80) : null;
  }
  if (patch.isActive !== undefined) {
    updates.isActive = Boolean(patch.isActive);
  }
  if (patch.sortOrder !== undefined && Number.isFinite(Number(patch.sortOrder))) {
    updates.sortOrder = Number(patch.sortOrder);
  }

  const [updated] = await db
    .update(products)
    .set(updates)
    .where(eq(products.id, existing.id))
    .returning();

  return updated ? rowToAdminRecord(updated) : null;
}

export async function deleteProduct(idParam: string): Promise<AdminProductRecord | null> {
  await seedCatalogProductsIfNeeded();

  const existingRows = /^\d+$/.test(idParam)
    ? await db.select().from(products).where(eq(products.id, Number(idParam))).limit(1)
    : await db.select().from(products).where(eq(products.slug, idParam)).limit(1);

  const existing = existingRows[0];
  if (!existing) return null;

  const [deleted] = await db
    .delete(products)
    .where(eq(products.id, existing.id))
    .returning();

  return deleted ? rowToAdminRecord(deleted) : null;
}

export async function restoreDefaultCatalogProducts(): Promise<number> {
  const seedRows = GAMES_CATALOG.map((g, idx) => ({
    slug: g.id,
    titleBn: g.titleBn,
    titleEn: g.titleEn,
    category: g.category,
    provider: g.provider,
    image: g.image,
    badge: g.badge || null,
    rtp: g.rtp || '97.0%',
    playableType: g.playableType,
    isLive: Boolean(g.isLive),
    minBet: Number(g.minBet) || 10,
    maxMultiplier: g.maxMultiplier || '5,000x',
    studioName: g.studioName || null,
    dealerName: g.dealerName || null,
    isActive: true,
    sortOrder: idx + 1,
  }));

  const inserted = await db
    .insert(products)
    .values(seedRows)
    .onConflictDoNothing()
    .returning({ id: products.id });

  await setAppConfig(CATALOG_SEEDED_KEY, 'true');
  return inserted.length;
}
