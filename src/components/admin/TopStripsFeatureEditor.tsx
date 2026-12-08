import React, { useEffect, useState } from 'react';
import {
  Edit3,
  LayoutList,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import type {
  DynamicBannerCardConfig,
  DynamicStripFeatureConfig,
  TopTickerFeatureConfig,
  TopWinStripFeatureConfig,
  TopWinStripItemConfig,
} from '../../types';

interface TopStripsFeatureEditorProps {
  mode: 'topTicker' | 'dynamicStrip' | 'topWinStrip';
  topTicker?: TopTickerFeatureConfig;
  dynamicStrip?: DynamicStripFeatureConfig;
  topWinStrip?: TopWinStripFeatureConfig;
  saving: boolean;
  onSaveTopTicker?: (next: TopTickerFeatureConfig) => Promise<void>;
  onSaveDynamicStrip?: (next: DynamicStripFeatureConfig) => Promise<void>;
  onSaveTopWinStrip?: (next: TopWinStripFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}

const STRIP_ACTIONS: Array<{
  value: DynamicBannerCardConfig['action'];
  label: string;
}> = [
  { value: 'deposit', label: 'ডিপোজিট মডাল' },
  { value: 'spin', label: 'দৈনিক স্পিন মডাল' },
  { value: 'jackpot_spin', label: 'জ্যাকপট মেগা হুইল' },
  { value: 'referral', label: 'রেফার বক্স' },
  { value: 'vip', label: 'VIP ক্লাব' },
  { value: 'aviator', label: 'Aviator গেম' },
  { value: 'super_ace', label: 'Super Ace গেম' },
  { value: 'fortune_tiger', label: 'Fortune Tiger গেম' },
  { value: 'fortune_gems_3', label: 'Fortune Gems 3 গেম' },
  { value: 'olympus', label: 'Gates of Olympus' },
  { value: 'plinko', label: 'Plinko গেম' },
  { value: 'roulette', label: 'Roulette গেম' },
];

export const TopStripsFeatureEditor: React.FC<TopStripsFeatureEditorProps> = ({
  mode,
  topTicker,
  dynamicStrip,
  topWinStrip,
  saving,
  onSaveTopTicker,
  onSaveDynamicStrip,
  onSaveTopWinStrip,
  onRestoreDefaults,
  onUploadImage,
}) => {
  const [tickerDraft, setTickerDraft] = useState<TopTickerFeatureConfig | null>(topTicker || null);
  const [stripDraft, setStripDraft] = useState<DynamicStripFeatureConfig | null>(
    dynamicStrip || null
  );
  const [winDraft, setWinDraft] = useState<TopWinStripFeatureConfig | null>(topWinStrip || null);
  const [uploading, setUploading] = useState(false);

  // Dynamic card modal state
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardIdx, setEditingCardIdx] = useState<number | null>(null);
  const [cardForm, setCardForm] = useState<DynamicBannerCardConfig>({
    id: '',
    accentLabel: 'JACKPOT WIN',
    alt: '',
    image: '',
    action: 'deposit',
    isActive: true,
  });

  // Top win item modal state
  const [winnerModalOpen, setWinnerModalOpen] = useState(false);
  const [editingWinnerIdx, setEditingWinnerIdx] = useState<number | null>(null);
  const [winnerForm, setWinnerForm] = useState<TopWinStripItemConfig>({
    id: '',
    name: '',
    maskedId: 'u***10',
    gameLabel: '',
    amountText: '৳ 25,000',
    image: '/assets/aistudio/Babu22_Jackpot_edcde97b.png',
    isActive: true,
  });

  useEffect(() => {
    if (topTicker) setTickerDraft(topTicker);
  }, [topTicker]);

  useEffect(() => {
    if (dynamicStrip) setStripDraft(dynamicStrip);
  }, [dynamicStrip]);

  useEffect(() => {
    if (topWinStrip) setWinDraft(topWinStrip);
  }, [topWinStrip]);

  const handleImageUpload = async (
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

  if (mode === 'topTicker' && tickerDraft && onSaveTopTicker) {
    return (
      <form
        onSubmit={async e => {
          e.preventDefault();
          await onSaveTopTicker(tickerDraft);
        }}
        className="space-y-5 max-w-4xl"
      >
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              টপ ভার্টিকাল প্রোমো টিকার সেক্টর
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              সবার উপরের গোল্ডেন জ্যাকপট ও ওয়েলকাম বোনাস রোটেটিং টিকার বার কন্ট্রোল করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onRestoreDefaults}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ডিফল্ট রিস্টোর
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              {saving ? 'সেভ হচ্ছে...' : 'টিকার সেভ করুন'}
            </button>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={tickerDraft.isActive}
              onChange={e => setTickerDraft(p => (p ? { ...p, isActive: e.target.checked } : p))}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            হোমপেজের সবার উপরে প্রোমো টিকার বার দেখান (Active)
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">বামপাশের ব্র্যান্ড ব্যাজ</label>
              <input
                type="text"
                value={tickerDraft.brandLabel}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, brandLabel: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">ব্যাকগ্রাউন্ড ওয়াটারমার্ক টেক্সট</label>
              <input
                type="text"
                value={tickerDraft.watermarkText}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, watermarkText: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">ক্লিক করলে কী ওপেন হবে</label>
              <select
                value={tickerDraft.clickAction}
                onChange={e =>
                  setTickerDraft(p =>
                    p
                      ? {
                          ...p,
                          clickAction: e.target.value as TopTickerFeatureConfig['clickAction'],
                        }
                      : p
                  )
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                <option value="deposit">ডিপোজিট মডাল</option>
                <option value="spin">দৈনিক স্পিন মডাল</option>
                <option value="jackpot_spin">জ্যাকপট মেগা হুইল</option>
                <option value="referral">রেফার সিস্টেম</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-xs text-slate-300 mb-1">স্লাইড ১: জ্যাকপট শিরোনাম</label>
              <input
                type="text"
                value={tickerDraft.jackpotText}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, jackpotText: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">স্লাইড ১: জ্যাকপট অ্যামাউন্ট</label>
              <input
                type="text"
                value={tickerDraft.jackpotAmountText}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, jackpotAmountText: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-300 font-mono font-bold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">স্লাইড ২: বোনাস টেক্সট</label>
              <input
                type="text"
                value={tickerDraft.bonusText}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, bonusText: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">স্লাইড ২: বোনাস হাইলাইট</label>
              <input
                type="text"
                value={tickerDraft.bonusHighlightText}
                onChange={e =>
                  setTickerDraft(p => (p ? { ...p, bonusHighlightText: e.target.value } : p))
                }
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-emerald-300 font-bold outline-none"
              />
            </div>
          </div>
        </div>
      </form>
    );
  }

  if (mode === 'dynamicStrip' && stripDraft && onSaveDynamicStrip) {
    const openAddCard = () => {
      setEditingCardIdx(null);
      setCardForm({
        id: `dcard-${Date.now()}`,
        accentLabel: 'NEW OFFER',
        alt: '',
        image: '/assets/aistudio/Babu22_Jackpot_edcde97b.png',
        action: 'deposit',
        isActive: true,
      });
      setCardModalOpen(true);
    };

    const openEditCard = (idx: number, card: DynamicBannerCardConfig) => {
      setEditingCardIdx(idx);
      setCardForm({ ...card });
      setCardModalOpen(true);
    };

    const handleSaveCardModal = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!cardForm.accentLabel.trim() || !cardForm.image.trim()) return;
      const nextCards = [...stripDraft.cards];
      if (editingCardIdx !== null) nextCards[editingCardIdx] = { ...cardForm };
      else nextCards.unshift({ ...cardForm });
      const next = { ...stripDraft, cards: nextCards };
      setStripDraft(next);
      setCardModalOpen(false);
      await onSaveDynamicStrip(next);
    };

    return (
      <div className="space-y-5 max-w-5xl">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              ডায়নামিক অফার স্ট্রিপ সেক্টর ({stripDraft.cards.length} কার্ড)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              হোমপেজের উপরের স্লাইডিং প্রোমো ও গেম অফার কার্ডগুলো যোগ, এডিট বা বন্ধ করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onRestoreDefaults}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ডিফল্ট রিস্টোর
            </button>
            <button
              type="button"
              onClick={openAddCard}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              নতুন কার্ড যোগ
            </button>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={stripDraft.isActive}
              onChange={async e => {
                const next = { ...stripDraft, isActive: e.target.checked };
                setStripDraft(next);
                await onSaveDynamicStrip(next);
              }}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            হোমপেজে ডায়নামিক অফার স্ট্রিপ চালু রাখুন
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {stripDraft.cards.map((card, idx) => (
              <div
                key={card.id || idx}
                className={`p-3.5 rounded-xl border bg-[#0B1120] flex flex-col justify-between gap-3 ${
                  card.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={card.image}
                    alt={card.alt || card.accentLabel}
                    className="w-16 h-16 rounded-lg object-cover border border-slate-800 bg-slate-900 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                      {card.accentLabel}
                    </span>
                    <div className="text-xs font-bold text-white line-clamp-2">{card.alt}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-mono text-sky-400">
                    Action → {card.action}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextCards = [...stripDraft.cards];
                        nextCards[idx] = { ...card, isActive: !card.isActive };
                        const next = { ...stripDraft, cards: nextCards };
                        setStripDraft(next);
                        await onSaveDynamicStrip(next);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        card.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {card.isActive ? 'চালু' : 'বন্ধ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCard(idx, card)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = {
                          ...stripDraft,
                          cards: stripDraft.cards.filter((_, i) => i !== idx),
                        };
                        setStripDraft(next);
                        await onSaveDynamicStrip(next);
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

        {cardModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={handleSaveCardModal}
              className="bg-[#111827] border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-3 my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white">
                  {editingCardIdx !== null ? 'ডায়নামিক কার্ড এডিট' : 'নতুন ডায়নামিক কার্ড'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">ব্যাজ / অ্যাকসেন্ট লেবেল *</label>
                  <input
                    type="text"
                    required
                    value={cardForm.accentLabel}
                    onChange={e => setCardForm(f => ({ ...f, accentLabel: e.target.value }))}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">অ্যাকশন</label>
                  <select
                    value={cardForm.action}
                    onChange={e =>
                      setCardForm(f => ({
                        ...f,
                        action: e.target.value as DynamicBannerCardConfig['action'],
                      }))
                    }
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    {STRIP_ACTIONS.map(a => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">বিস্তারিত বিবরণ (Alt Text)</label>
                <input
                  type="text"
                  value={cardForm.alt}
                  onChange={e => setCardForm(f => ({ ...f, alt: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-300">কার্ড ছবি URL / আপলোড *</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={cardForm.image}
                    onChange={e => setCardForm(f => ({ ...f, image: e.target.value }))}
                    className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                  <label className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    আপলোড
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={e => handleImageUpload(e, url => setCardForm(f => ({ ...f, image: url })))}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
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
  }

  if (mode === 'topWinStrip' && winDraft && onSaveTopWinStrip) {
    const openAddWinner = () => {
      setEditingWinnerIdx(null);
      setWinnerForm({
        id: `topwin-${Date.now()}`,
        name: '',
        maskedId: `u***${Math.floor(10 + Math.random() * 89)}`,
        gameLabel: '',
        amountText: '৳ 50,000',
        image: '/assets/aistudio/Babu22_Jackpot_edcde97b.png',
        isActive: true,
      });
      setWinnerModalOpen(true);
    };

    const openEditWinner = (idx: number, w: TopWinStripItemConfig) => {
      setEditingWinnerIdx(idx);
      setWinnerForm({ ...w });
      setWinnerModalOpen(true);
    };

    const handleSaveWinnerModal = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!winnerForm.name.trim() || !winnerForm.amountText.trim()) return;
      const nextList = [...winDraft.winners];
      if (editingWinnerIdx !== null) nextList[editingWinnerIdx] = { ...winnerForm };
      else nextList.unshift({ ...winnerForm });
      const next = { ...winDraft, winners: nextList };
      setWinDraft(next);
      setWinnerModalOpen(false);
      await onSaveTopWinStrip(next);
    };

    return (
      <div className="space-y-5 max-w-5xl">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              টপ উইন ফিড স্ট্রিপ সেক্টর ({winDraft.winners.length} এন্ট্রি)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              হোমপেজের লাইভ রোলিং জয়ী প্লেয়ারদের তালিকা, গেম ও টাকার অ্যামাউন্ট ম্যানেজ করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onRestoreDefaults}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ডিফল্ট রিস্টোর
            </button>
            <button
              type="button"
              onClick={openAddWinner}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              নতুন উইনার যোগ
            </button>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={winDraft.isActive}
                onChange={async e => {
                  const next = { ...winDraft, isActive: e.target.checked };
                  setWinDraft(next);
                  await onSaveTopWinStrip(next);
                }}
                className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
              />
              লাইভ উইন স্ট্রিপ চালু রাখুন
            </label>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={winDraft.badgeLabel}
                onChange={e => setWinDraft(p => (p ? { ...p, badgeLabel: e.target.value } : p))}
                placeholder="যেমন: LIVE BIG WIN"
                className="bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => onSaveTopWinStrip(winDraft)}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                ব্যাজ সেভ
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {winDraft.winners.map((w, idx) => (
              <div
                key={w.id || idx}
                className={`p-3 rounded-xl border bg-[#0B1120] flex items-center justify-between gap-2.5 ${
                  w.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={w.image}
                    alt={w.gameLabel}
                    className="w-10 h-10 rounded-lg object-cover border border-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {w.name} <span className="text-[10px] text-slate-500 font-mono">({w.maskedId})</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {w.gameLabel} · <span className="text-emerald-400 font-bold tabular-nums">{w.amountText}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextList = [...winDraft.winners];
                      nextList[idx] = { ...w, isActive: !w.isActive };
                      const next = { ...winDraft, winners: nextList };
                      setWinDraft(next);
                      await onSaveTopWinStrip(next);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      w.isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {w.isActive ? 'চালু' : 'বন্ধ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditWinner(idx, w)}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = {
                        ...winDraft,
                        winners: winDraft.winners.filter((_, i) => i !== idx),
                      };
                      setWinDraft(next);
                      await onSaveTopWinStrip(next);
                    }}
                    className="p-1 rounded bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {winnerModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveWinnerModal}
              className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white">
                  {editingWinnerIdx !== null ? 'উইনার এডিট' : 'নতুন উইনার যোগ'}
                </h3>
                <button
                  type="button"
                  onClick={() => setWinnerModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">প্লেয়ার নাম *</label>
                  <input
                    type="text"
                    required
                    value={winnerForm.name}
                    onChange={e => setWinnerForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">টাকার অ্যামাউন্ট *</label>
                  <input
                    type="text"
                    required
                    value={winnerForm.amountText}
                    onChange={e => setWinnerForm(f => ({ ...f, amountText: e.target.value }))}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-emerald-300 font-bold outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">গেম নাম *</label>
                  <input
                    type="text"
                    required
                    value={winnerForm.gameLabel}
                    onChange={e => setWinnerForm(f => ({ ...f, gameLabel: e.target.value }))}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">মাস্কড আইডি</label>
                  <input
                    type="text"
                    value={winnerForm.maskedId}
                    onChange={e => setWinnerForm(f => ({ ...f, maskedId: e.target.value }))}
                    className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-300">গেম আইকন / ছবি</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={winnerForm.image}
                    onChange={e => setWinnerForm(f => ({ ...f, image: e.target.value }))}
                    className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                  <label className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    আপলোড
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={e =>
                        handleImageUpload(e, url =>
                          setWinnerForm(f => ({ ...f, image: url }))
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setWinnerModalOpen(false)}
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
  }

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 text-xs text-slate-400 flex items-center gap-2">
      <LayoutList className="w-4 h-4 text-amber-400" />
      কনফিগারেশন লোড হচ্ছে...
    </div>
  );
};
