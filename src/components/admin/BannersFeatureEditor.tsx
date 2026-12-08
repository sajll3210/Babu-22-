import React, { useEffect, useState } from 'react';
import {
  Edit3,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { BannersFeatureConfig, HeroSlideConfig, PromoSlideConfig } from '../../types';

interface BannersFeatureEditorProps {
  config: BannersFeatureConfig;
  saving: boolean;
  onSave: (next: BannersFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}

const PROMO_ACTIONS: Array<{ value: PromoSlideConfig['action']; label: string }> = [
  { value: 'deposit', label: 'ডিপোজিট মডাল খুলবে' },
  { value: 'aviator', label: 'Aviator গেম চালু হবে' },
  { value: 'spin', label: 'দৈনিক স্পিন খুলবে' },
  { value: 'referral', label: 'রেফার বক্স খুলবে' },
];

const HERO_CTA_ACTIONS = [
  'super_ace',
  'charge_buffalo',
  'anuket',
  'cowboy_crash',
  'gunsmith',
  'rodeo',
  'dice',
  'plinko',
  'fortune_gems_3',
  'babu22',
  'fortune_tiger',
  'hades',
  'starlight',
  'big_bass',
  'olympus',
  'under7',
  'deposit',
  'aviator',
  'spin',
  'referral',
];

export const BannersFeatureEditor: React.FC<BannersFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
  onUploadImage,
}) => {
  const [draft, setDraft] = useState<BannersFeatureConfig>(config);
  const [tab, setTab] = useState<'promo' | 'hero'>('promo');
  const [uploading, setUploading] = useState(false);

  // Promo Modal
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromoIdx, setEditingPromoIdx] = useState<number | null>(null);
  const [promoForm, setPromoForm] = useState<PromoSlideConfig>({
    id: '',
    image: '',
    title: '',
    action: 'deposit',
    isActive: true,
  });

  // Hero Modal
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [editingHeroIdx, setEditingHeroIdx] = useState<number | null>(null);
  const [heroForm, setHeroForm] = useState<HeroSlideConfig>({
    id: '',
    badge: '',
    title: '',
    subtitle: '',
    ctaText: 'এখনই খেলুন',
    ctaAction: 'deposit',
    highlight: 'হট অফার',
    customLogo: '',
    isActive: true,
  });

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    applyUrl: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) applyUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const openAddPromo = () => {
    setEditingPromoIdx(null);
    setPromoForm({
      id: `promo-${Date.now()}`,
      image: '',
      title: '',
      action: 'deposit',
      isActive: true,
    });
    setPromoModalOpen(true);
  };

  const openEditPromo = (idx: number, slide: PromoSlideConfig) => {
    setEditingPromoIdx(idx);
    setPromoForm({ ...slide });
    setPromoModalOpen(true);
  };

  const handleSavePromoModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.image.trim() || !promoForm.title.trim()) return;
    const nextSlides = [...draft.promoSlides];
    if (editingPromoIdx !== null) nextSlides[editingPromoIdx] = { ...promoForm };
    else nextSlides.unshift({ ...promoForm });
    const next = { ...draft, promoSlides: nextSlides };
    setDraft(next);
    setPromoModalOpen(false);
    await onSave(next);
  };

  const openAddHero = () => {
    setEditingHeroIdx(null);
    setHeroForm({
      id: `hero-${Date.now()}`,
      badge: 'নতুন অফার • VIP',
      title: '',
      subtitle: '',
      ctaText: 'এখনই খেলুন',
      ctaAction: 'deposit',
      highlight: 'মেগা জ্যাকপট',
      customLogo: '',
      isActive: true,
    });
    setHeroModalOpen(true);
  };

  const openEditHero = (idx: number, slide: HeroSlideConfig) => {
    setEditingHeroIdx(idx);
    setHeroForm({ ...slide, customLogo: slide.customLogo || '' });
    setHeroModalOpen(true);
  };

  const handleSaveHeroModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroForm.title.trim()) return;
    const cleaned: HeroSlideConfig = {
      ...heroForm,
      customLogo: heroForm.customLogo?.trim() || undefined,
    };
    const nextSlides = [...draft.heroSlides];
    if (editingHeroIdx !== null) nextSlides[editingHeroIdx] = cleaned;
    else nextSlides.unshift(cleaned);
    const next = { ...draft, heroSlides: nextSlides };
    setDraft(next);
    setHeroModalOpen(false);
    await onSave(next);
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            ব্যানার ও প্রমোশন স্লাইডার (Promo & Hero Banners)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            টপ ২-কলাম প্রোমো ব্যানার এবং মেইন হিরো স্লাইডার ব্যানার আলাদা আলাদা যোগ, ছবি বদল বা বাতিল করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onRestoreDefaults()}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ডিফল্ট রিস্টোর
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(draft)}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {saving ? 'সেভ হচ্ছে...' : 'সব ব্যানার সেভ'}
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('promo')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
              tab === 'promo'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#111827] text-slate-300 border-slate-800'
            }`}
          >
            টপ প্রোমো ক্যারোসেল ({draft.promoSlides.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('hero')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
              tab === 'hero'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#111827] text-slate-300 border-slate-800'
            }`}
          >
            হিরো ব্যানার স্লাইডার ({draft.heroSlides.length})
          </button>
        </div>

        <button
          type="button"
          onClick={tab === 'promo' ? openAddPromo : openAddHero}
          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {tab === 'promo' ? 'নতুন প্রোমো ব্যানার' : 'নতুন হিরো স্লাইড'}
        </button>
      </div>

      {/* Top Promo Carousel Tab */}
      {tab === 'promo' && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.promoActive}
              onChange={async e => {
                const next = { ...draft, promoActive: e.target.checked };
                setDraft(next);
                await onSave(next);
              }}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            হোমপেজে টপ প্রোমো ক্যারোসেল চালু রাখুন
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.promoSlides.map((slide, idx) => (
              <div
                key={slide.id || idx}
                className={`p-3 rounded-xl border bg-[#0B1120] flex flex-col gap-3 ${
                  slide.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-36 object-cover rounded-lg bg-slate-900 border border-slate-800"
                />
                <div className="text-xs font-bold text-white line-clamp-2">{slide.title}</div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                  <span className="text-[11px] text-amber-400 font-mono">
                    Action: {slide.action}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextSlides = [...draft.promoSlides];
                        nextSlides[idx] = { ...slide, isActive: !slide.isActive };
                        const next = { ...draft, promoSlides: nextSlides };
                        setDraft(next);
                        await onSave(next);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        slide.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {slide.isActive ? 'চালু' : 'বন্ধ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditPromo(idx, slide)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = {
                          ...draft,
                          promoSlides: draft.promoSlides.filter((_, i) => i !== idx),
                        };
                        setDraft(next);
                        await onSave(next);
                      }}
                      className="p-1.5 rounded bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hero Slider Tab */}
      {tab === 'hero' && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={draft.heroActive}
                onChange={async e => {
                  const next = { ...draft, heroActive: e.target.checked };
                  setDraft(next);
                  await onSave(next);
                }}
                className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
              />
              হোমপেজে হিরো ব্যানার চালু রাখুন
            </label>
          </div>

          {/* Hero Background Image */}
          <div className="space-y-2">
            <label className="block text-xs text-slate-300">হিরো ব্যাকগ্রাউন্ড ছবি</label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={draft.heroBackgroundImage}
                onChange={e =>
                  setDraft(prev => ({ ...prev, heroBackgroundImage: e.target.value }))
                }
                className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                {uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={e =>
                    handleUpload(e, url =>
                      setDraft(prev => ({ ...prev, heroBackgroundImage: url }))
                    )
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            {draft.heroSlides.map((slide, idx) => (
              <div
                key={slide.id || idx}
                className={`p-3.5 rounded-xl border bg-[#0B1120] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  slide.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] text-amber-400 font-semibold">
                    {slide.badge} · {slide.highlight}
                  </div>
                  <div className="text-sm font-bold text-white">{slide.title}</div>
                  <p className="text-xs text-slate-400 line-clamp-1">{slide.subtitle}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextSlides = [...draft.heroSlides];
                      nextSlides[idx] = { ...slide, isActive: !slide.isActive };
                      const next = { ...draft, heroSlides: nextSlides };
                      setDraft(next);
                      await onSave(next);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                      slide.isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {slide.isActive ? 'চালু' : 'বন্ধ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditHero(idx, slide)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = {
                        ...draft,
                        heroSlides: draft.heroSlides.filter((_, i) => i !== idx),
                      };
                      setDraft(next);
                      await onSave(next);
                    }}
                    className="p-1.5 rounded bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promo Slide Modal */}
      {promoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePromoModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingPromoIdx !== null ? 'প্রোমো ব্যানার এডিট' : 'নতুন প্রোমো ব্যানার'}
              </h3>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">ব্যানার টাইটেল *</label>
              <input
                type="text"
                required
                value={promoForm.title}
                onChange={e => setPromoForm(f => ({ ...f, title: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">ক্লিক করলে কী খুলবে?</label>
              <select
                value={promoForm.action}
                onChange={e =>
                  setPromoForm(f => ({
                    ...f,
                    action: e.target.value as PromoSlideConfig['action'],
                  }))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                {PROMO_ACTIONS.map(a => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300">ব্যানার ছবি *</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={promoForm.image}
                  onChange={e => setPromoForm(f => ({ ...f, image: e.target.value }))}
                  className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <label className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  আপলোড
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={e =>
                      handleUpload(e, url => setPromoForm(f => ({ ...f, image: url })))
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Hero Slide Modal */}
      {heroModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveHeroModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingHeroIdx !== null ? 'হিরো স্লাইড এডিট' : 'নতুন হিরো স্লাইড যোগ'}
              </h3>
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">ব্যাজ</label>
                <input
                  type="text"
                  value={heroForm.badge}
                  onChange={e => setHeroForm(f => ({ ...f, badge: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">হাইলাইট</label>
                <input
                  type="text"
                  value={heroForm.highlight}
                  onChange={e => setHeroForm(f => ({ ...f, highlight: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">টাইটেল *</label>
              <input
                type="text"
                required
                value={heroForm.title}
                onChange={e => setHeroForm(f => ({ ...f, title: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">সাবটাইটেল</label>
              <textarea
                rows={2}
                value={heroForm.subtitle}
                onChange={e => setHeroForm(f => ({ ...f, subtitle: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">বাটন টেক্সট</label>
                <input
                  type="text"
                  value={heroForm.ctaText}
                  onChange={e => setHeroForm(f => ({ ...f, ctaText: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">বাটন অ্যাকশন</label>
                <select
                  value={heroForm.ctaAction}
                  onChange={e => setHeroForm(f => ({ ...f, ctaAction: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {HERO_CTA_ACTIONS.map(act => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300">ডানপাশের লোগো (ঐচ্ছিক)</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={heroForm.customLogo || ''}
                  onChange={e => setHeroForm(f => ({ ...f, customLogo: e.target.value }))}
                  placeholder="/assets/... বা খালি রাখুন"
                  className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <label className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  আপলোড
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={e =>
                      handleUpload(e, url => setHeroForm(f => ({ ...f, customLogo: url })))
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
