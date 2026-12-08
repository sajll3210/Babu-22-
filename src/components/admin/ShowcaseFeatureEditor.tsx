import React, { useEffect, useMemo, useState } from 'react';
import {
  Coins,
  Disc,
  Edit3,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  RoulettePictureCardConfig,
  RouletteShowcaseFeatureConfig,
  SlotPhotoBoardConfig,
  SlotPictureCardConfig,
  SlotShowcaseFeatureConfig,
} from '../../types';

type ShowcaseMode = 'slots' | 'roulette';

interface ShowcaseFeatureEditorProps {
  mode: ShowcaseMode;
  slotConfig?: SlotShowcaseFeatureConfig;
  rouletteConfig?: RouletteShowcaseFeatureConfig;
  saving: boolean;
  onSaveSlot: (next: SlotShowcaseFeatureConfig) => Promise<void>;
  onSaveRoulette: (next: RouletteShowcaseFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
  onOpenCatalogCategory: (categoryId: string) => void;
}

const SLOT_TAGS = [
  '777 Classic',
  'Megaways & Lions',
  'Hold & Win',
  'Crazy & Arcade',
  'Adventure Slots',
];

const ROULETTE_TAGS = [
  'Crazy Time & Wheel',
  'Live VIP & Speed',
  'Lightning & 50x',
  'CreedRoomz & Ezugi',
  'Global Tables',
];

export const ShowcaseFeatureEditor: React.FC<ShowcaseFeatureEditorProps> = ({
  mode,
  slotConfig,
  rouletteConfig,
  saving,
  onSaveSlot,
  onSaveRoulette,
  onRestoreDefaults,
  onUploadImage,
  onOpenCatalogCategory,
}) => {
  const isSlots = mode === 'slots';

  const [slotDraft, setSlotDraft] = useState<SlotShowcaseFeatureConfig | undefined>(slotConfig);
  const [rouletteDraft, setRouletteDraft] = useState<RouletteShowcaseFeatureConfig | undefined>(
    rouletteConfig
  );
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('All');
  const [subTab, setSubTab] = useState<'cards' | 'boards'>('cards');
  const [uploading, setUploading] = useState(false);

  // Card Modal State
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardIdx, setEditingCardIdx] = useState<number | null>(null);
  const [cardForm, setCardForm] = useState<{
    id: string;
    title: string;
    provider: string;
    optionTag: string;
    image: string;
    isActive: boolean;
  }>({
    id: '',
    title: '',
    provider: isSlots ? 'Spinomenal' : 'Evolution',
    optionTag: isSlots ? '777 Classic' : 'Live VIP & Speed',
    image: '',
    isActive: true,
  });

  // Board Modal State (for slots boards)
  const [boardModalOpen, setBoardModalOpen] = useState(false);
  const [editingBoardIdx, setEditingBoardIdx] = useState<number | null>(null);
  const [boardForm, setBoardForm] = useState<SlotPhotoBoardConfig>({
    id: '',
    image: '',
    titleEn: '',
    titleBn: '',
    subtitle: '',
    optionTag: '777 Classic',
    gamesCount: '২০+ গেম',
    isActive: true,
  });

  useEffect(() => {
    setSlotDraft(slotConfig);
  }, [slotConfig]);

  useEffect(() => {
    setRouletteDraft(rouletteConfig);
  }, [rouletteConfig]);

  useEffect(() => {
    setSearch('');
    setTagFilter('All');
    setSubTab('cards');
  }, [mode]);

  const activeConfig = isSlots ? slotDraft : rouletteDraft;
  const items: Array<SlotPictureCardConfig | RoulettePictureCardConfig> = useMemo(
    () => activeConfig?.items || [],
    [activeConfig]
  );

  const availableTags = useMemo(() => {
    const base = new Set<string>(isSlots ? SLOT_TAGS : ROULETTE_TAGS);
    for (const item of items) {
      if (item.optionTag) base.add(item.optionTag);
    }
    return ['All', ...Array.from(base)];
  }, [items, isSlots]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (tagFilter !== 'All' && item.optionTag !== tagFilter && item.provider !== tagFilter) {
          return false;
        }
        if (q) {
          const hay = `${item.title} ${item.provider} ${item.optionTag}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [items, search, tagFilter]);

  if (!activeConfig) return null;

  const saveCurrentDraft = async (
    nextSlot?: SlotShowcaseFeatureConfig,
    nextRoulette?: RouletteShowcaseFeatureConfig
  ) => {
    if (isSlots && (nextSlot || slotDraft)) {
      await onSaveSlot(nextSlot || slotDraft!);
    } else if (!isSlots && (nextRoulette || rouletteDraft)) {
      await onSaveRoulette(nextRoulette || rouletteDraft!);
    }
  };

  const handleToggleSection = async () => {
    if (isSlots && slotDraft) {
      const next = { ...slotDraft, isActive: !slotDraft.isActive };
      setSlotDraft(next);
      await saveCurrentDraft(next, undefined);
    } else if (!isSlots && rouletteDraft) {
      const next = { ...rouletteDraft, isActive: !rouletteDraft.isActive };
      setRouletteDraft(next);
      await saveCurrentDraft(undefined, next);
    }
  };

  const handleToggleItemActive = async (idx: number) => {
    if (isSlots && slotDraft) {
      const nextItems = [...slotDraft.items];
      nextItems[idx] = { ...nextItems[idx], isActive: !nextItems[idx].isActive };
      const next = { ...slotDraft, items: nextItems };
      setSlotDraft(next);
      await saveCurrentDraft(next, undefined);
    } else if (!isSlots && rouletteDraft) {
      const nextItems = [...rouletteDraft.items];
      nextItems[idx] = { ...nextItems[idx], isActive: !nextItems[idx].isActive };
      const next = { ...rouletteDraft, items: nextItems };
      setRouletteDraft(next);
      await saveCurrentDraft(undefined, next);
    }
  };

  const handleDeleteItem = async (idx: number) => {
    if (isSlots && slotDraft) {
      const next = { ...slotDraft, items: slotDraft.items.filter((_, i) => i !== idx) };
      setSlotDraft(next);
      await saveCurrentDraft(next, undefined);
    } else if (!isSlots && rouletteDraft) {
      const next = { ...rouletteDraft, items: rouletteDraft.items.filter((_, i) => i !== idx) };
      setRouletteDraft(next);
      await saveCurrentDraft(undefined, next);
    }
  };

  const openAddCard = () => {
    setEditingCardIdx(null);
    setCardForm({
      id: `${isSlots ? 'slot' : 'roulette'}-${Date.now()}`,
      title: '',
      provider: isSlots ? 'Spinomenal' : 'Evolution',
      optionTag: isSlots ? '777 Classic' : 'Live VIP & Speed',
      image: '',
      isActive: true,
    });
    setCardModalOpen(true);
  };

  const openEditCard = (idx: number, item: SlotPictureCardConfig | RoulettePictureCardConfig) => {
    setEditingCardIdx(idx);
    setCardForm({ ...item });
    setCardModalOpen(true);
  };

  const handleSaveCardModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardForm.title.trim() || !cardForm.image.trim()) return;
    if (isSlots && slotDraft) {
      const nextItems = [...slotDraft.items];
      if (editingCardIdx !== null) nextItems[editingCardIdx] = { ...cardForm };
      else nextItems.unshift({ ...cardForm });
      const next = { ...slotDraft, items: nextItems };
      setSlotDraft(next);
      setCardModalOpen(false);
      await saveCurrentDraft(next, undefined);
    } else if (!isSlots && rouletteDraft) {
      const nextItems = [...rouletteDraft.items];
      if (editingCardIdx !== null) nextItems[editingCardIdx] = { ...cardForm };
      else nextItems.unshift({ ...cardForm });
      const next = { ...rouletteDraft, items: nextItems };
      setRouletteDraft(next);
      setCardModalOpen(false);
      await saveCurrentDraft(undefined, next);
    }
  };

  const handleUploadCardImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setCardForm(prev => ({ ...prev, image: url }));
    } finally {
      setUploading(false);
    }
  };

  const handleUploadBoardImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setBoardForm(prev => ({ ...prev, image: url }));
    } finally {
      setUploading(false);
    }
  };

  const openAddBoard = () => {
    setEditingBoardIdx(null);
    setBoardForm({
      id: `board-${Date.now()}`,
      image: '',
      titleEn: '',
      titleBn: '',
      subtitle: '',
      optionTag: '777 Classic',
      gamesCount: '২০+ গেম',
      isActive: true,
    });
    setBoardModalOpen(true);
  };

  const openEditBoard = (idx: number, b: SlotPhotoBoardConfig) => {
    setEditingBoardIdx(idx);
    setBoardForm({ ...b });
    setBoardModalOpen(true);
  };

  const handleSaveBoardModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotDraft || !boardForm.titleBn.trim() || !boardForm.image.trim()) return;
    const nextBoards = [...slotDraft.boards];
    if (editingBoardIdx !== null) nextBoards[editingBoardIdx] = { ...boardForm };
    else nextBoards.push({ ...boardForm });
    const next = { ...slotDraft, boards: nextBoards };
    setSlotDraft(next);
    setBoardModalOpen(false);
    await saveCurrentDraft(next, undefined);
  };

  const handleToggleBoardActive = async (idx: number) => {
    if (!slotDraft) return;
    const nextBoards = [...slotDraft.boards];
    nextBoards[idx] = { ...nextBoards[idx], isActive: !nextBoards[idx].isActive };
    const next = { ...slotDraft, boards: nextBoards };
    setSlotDraft(next);
    await saveCurrentDraft(next, undefined);
  };

  const handleDeleteBoard = async (idx: number) => {
    if (!slotDraft) return;
    const next = { ...slotDraft, boards: slotDraft.boards.filter((_, i) => i !== idx) };
    setSlotDraft(next);
    await saveCurrentDraft(next, undefined);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            {isSlots ? (
              <Coins className="w-4 h-4 text-amber-400" />
            ) : (
              <Disc className="w-4 h-4 text-rose-400" />
            )}
            {isSlots
              ? `স্লটস ও All Slots শোকেস (${items.length}টি স্লট কার্ড)`
              : `লাইভ ক্যাসিনো ও All Roulette শোকেস (${items.length}টি টেবিল)`}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {isSlots
              ? 'All Slots সেকশনের প্রতিটি ছবির স্লট কার্ড ও ফটো বোর্ড এখানে যোগ, এডিট বা বাদ দিতে পারবেন।'
              : 'All Roulette ও লাইভ ক্যাসিনো শোকেসের প্রতিটি টেবিল এখানে যোগ, এডিট বা বাদ দিতে পারবেন।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenCatalogCategory(isSlots ? 'slots' : 'live')}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-sky-300 inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {isSlots ? 'স্লট প্রডাক্ট ক্যাটালগ দেখুন' : 'লাইভ ক্যাসিনো ক্যাটালগ দেখুন'}
          </button>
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
            onClick={isSlots && subTab === 'boards' ? openAddBoard : openAddCard}
            className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {isSlots && subTab === 'boards'
              ? 'নতুন ফটো বোর্ড যোগ'
              : isSlots
              ? 'নতুন স্লট যোগ করুন'
              : 'নতুন রুলেট টেবিল যোগ'}
          </button>
        </div>
      </div>

      {/* Section Title / Active Bar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={activeConfig.isActive}
              onChange={handleToggleSection}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            হোমপেজে এই শোকেস সেকশনটি চালু রাখুন
            <span
              className={`text-xs font-bold ${
                activeConfig.isActive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {activeConfig.isActive ? '(চালু)' : '(বন্ধ)'}
            </span>
          </label>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveCurrentDraft()}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'সেভ হচ্ছে...' : 'হেডার সেভ করুন'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">কিকার লেবেল</label>
            <input
              type="text"
              value={activeConfig.kickerLabel}
              onChange={e => {
                if (isSlots && slotDraft) setSlotDraft({ ...slotDraft, kickerLabel: e.target.value });
                else if (!isSlots && rouletteDraft)
                  setRouletteDraft({ ...rouletteDraft, kickerLabel: e.target.value });
              }}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">সেকশন শিরোনাম</label>
            <input
              type="text"
              value={activeConfig.sectionTitle}
              onChange={e => {
                if (isSlots && slotDraft) setSlotDraft({ ...slotDraft, sectionTitle: e.target.value });
                else if (!isSlots && rouletteDraft)
                  setRouletteDraft({ ...rouletteDraft, sectionTitle: e.target.value });
              }}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          {!isSlots && rouletteDraft && (
            <div>
              <label className="block text-xs text-slate-300 mb-1">সাবটাইটেল লেবেল</label>
              <input
                type="text"
                value={rouletteDraft.subtitleLabel}
                onChange={e =>
                  setRouletteDraft({ ...rouletteDraft, subtitleLabel: e.target.value })
                }
                className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Sub-tabs for Slots (Cards vs Gallery Boards) */}
      {isSlots && slotDraft && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('cards')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
              subTab === 'cards'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#111827] text-slate-300 border-slate-800'
            }`}
          >
            All Slots কার্ডসমূহ ({slotDraft.items.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('boards')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
              subTab === 'boards'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#111827] text-slate-300 border-slate-800'
            }`}
          >
            স্লট গ্যালারি বোর্ড ({slotDraft.boards.length})
          </button>
        </div>
      )}

      {/* Cards Grid Management */}
      {(!isSlots || subTab === 'cards') && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="নাম, প্রোভাইডার বা ক্যাটাগরি ট্যাগ দিয়ে খুঁজুন..."
                className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <select
              value={tagFilter}
              onChange={e => setTagFilter(e.target.value)}
              className="bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            >
              {availableTags.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredItems.map(({ item, idx }) => (
              <div
                key={item.id || idx}
                className={`p-3 rounded-xl border bg-[#0B1120] flex items-center gap-3 ${
                  item.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-12 h-16 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-900"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-bold text-white truncate">{item.title}</div>
                  <div className="text-[10px] text-amber-400 truncate">
                    {item.provider} · {item.optionTag}
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleItemActive(idx)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        item.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {item.isActive ? 'চালু' : 'হাইড'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCard(idx, item)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      title="এডিট"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="p-1 rounded bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="py-10 text-center text-xs text-slate-500">
              কোনো আইটেম পাওয়া যায়নি। নতুন আইটেম যোগ করুন।
            </div>
          )}
        </div>
      )}

      {/* Slot Photo Boards Grid */}
      {isSlots && subTab === 'boards' && slotDraft && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slotDraft.boards.map((board, idx) => (
            <div
              key={board.id || idx}
              className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden flex flex-col"
            >
              <img
                src={board.image}
                alt={board.titleEn}
                className="w-full h-40 object-cover object-top bg-slate-900"
              />
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] text-amber-400 font-semibold">
                    {board.optionTag} · {board.gamesCount}
                  </div>
                  <div className="text-sm font-bold text-white">{board.titleBn}</div>
                  <div className="text-xs text-slate-400">{board.titleEn}</div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{board.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleToggleBoardActive(idx)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                      board.isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {board.isActive ? 'চালু' : 'বন্ধ'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditBoard(idx, board)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBoard(idx)}
                      className="px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600 text-xs text-rose-300 hover:text-white border border-rose-500/30 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      বাতিল
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Card Modal */}
      {cardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCardModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingCardIdx !== null
                  ? 'কার্ড এডিট করুন'
                  : isSlots
                  ? 'নতুন স্লট কার্ড যোগ করুন'
                  : 'নতুন রুলেট টেবিল যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">গেমের নাম *</label>
              <input
                type="text"
                required
                value={cardForm.title}
                onChange={e => setCardForm(f => ({ ...f, title: e.target.value }))}
                placeholder={isSlots ? 'e.g. 777 Mega Strike' : 'e.g. Lightning Roulette VIP'}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">প্রোভাইডার *</label>
                <input
                  type="text"
                  required
                  value={cardForm.provider}
                  onChange={e => setCardForm(f => ({ ...f, provider: e.target.value }))}
                  placeholder="Spinomenal / Pragmatic Play"
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">ফিল্টার ট্যাগ *</label>
                <input
                  type="text"
                  required
                  list={isSlots ? 'slot-tag-list' : 'roulette-tag-list'}
                  value={cardForm.optionTag}
                  onChange={e => setCardForm(f => ({ ...f, optionTag: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <datalist id={isSlots ? 'slot-tag-list' : 'roulette-tag-list'}>
                  {(isSlots ? SLOT_TAGS : ROULETTE_TAGS).map(t => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-slate-300">ছবির লিংক বা আপলোড *</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={cardForm.image}
                  onChange={e => setCardForm(f => ({ ...f, image: e.target.value }))}
                  placeholder="/assets/... বা /uploads/..."
                  className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1 shrink-0">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  {uploading ? '...' : 'আপলোড'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleUploadCardImage}
                    className="hidden"
                  />
                </label>
              </div>
              {cardForm.image && (
                <img
                  src={cardForm.image}
                  alt="Preview"
                  className="w-16 h-20 rounded-lg object-cover border border-slate-700"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardForm.isActive}
                  onChange={e => setCardForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="rounded border-slate-700 bg-[#0B1120] text-amber-500"
                />
                সাইটে সক্রিয় দেখান
              </label>

              <div className="flex items-center gap-2">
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
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Board Modal (Slots) */}
      {boardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBoardModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingBoardIdx !== null ? 'গ্যালারি বোর্ড এডিট' : 'নতুন গ্যালারি বোর্ড যোগ'}
              </h3>
              <button
                type="button"
                onClick={() => setBoardModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">বাংলা শিরোনাম *</label>
              <input
                type="text"
                required
                value={boardForm.titleBn}
                onChange={e => setBoardForm(f => ({ ...f, titleBn: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">ইংরেজি শিরোনাম *</label>
              <input
                type="text"
                required
                value={boardForm.titleEn}
                onChange={e => setBoardForm(f => ({ ...f, titleEn: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">সাবটাইটেল</label>
              <input
                type="text"
                value={boardForm.subtitle}
                onChange={e => setBoardForm(f => ({ ...f, subtitle: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">ট্যাগ</label>
                <input
                  type="text"
                  value={boardForm.optionTag}
                  onChange={e => setBoardForm(f => ({ ...f, optionTag: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">গেম সংখ্যা লেবেল</label>
                <input
                  type="text"
                  value={boardForm.gamesCount}
                  onChange={e => setBoardForm(f => ({ ...f, gamesCount: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300">বোর্ড ছবি *</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={boardForm.image}
                  onChange={e => setBoardForm(f => ({ ...f, image: e.target.value }))}
                  className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <label className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  আপলোড
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleUploadBoardImage}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setBoardModalOpen(false)}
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
