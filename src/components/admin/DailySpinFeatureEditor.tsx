import React, { useEffect, useState } from 'react';
import { Disc, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import type { DailySpinFeatureConfig, DailySpinSegmentConfig } from '../../types';

interface DailySpinFeatureEditorProps {
  config: DailySpinFeatureConfig;
  saving: boolean;
  onSave: (next: DailySpinFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}

const SEGMENT_TYPES: Array<{ value: DailySpinSegmentConfig['type']; label: string }> = [
  { value: 'good_luck', label: 'Good Luck (No Cash)' },
  { value: 'cash', label: 'Cash Bonus (টাকা)' },
  { value: 'free_game', label: 'Free Game Bonus' },
  { value: 'jackpot_500', label: 'Mega Jackpot Box' },
];

export const DailySpinFeatureEditor: React.FC<DailySpinFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
  onUploadImage,
}) => {
  const [draft, setDraft] = useState<DailySpinFeatureConfig>(config);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setDraft(prev => ({ ...prev, image: url }));
    } finally {
      setUploading(false);
    }
  };

  const updateSegment = <K extends keyof DailySpinSegmentConfig>(
    idx: number,
    key: K,
    value: DailySpinSegmentConfig[K]
  ) => {
    setDraft(prev => {
      const next = [...prev.segments];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, segments: next };
    });
  };

  const addSegment = () => {
    const newSeg: DailySpinSegmentConfig = {
      id: `seg-${Date.now()}`,
      label: '১০০ টাকা বোনাস',
      wheelText: '৳১০০',
      amount: 100,
      type: 'cash',
      angle: 36,
      color: '#10b981',
      textColor: '#ffffff',
      canWin: true,
      isSmallBox: false,
    };
    setDraft(prev => ({ ...prev, segments: [...prev.segments, newSeg] }));
  };

  const removeSegment = (idx: number) => {
    if (draft.segments.length <= 2) return;
    setDraft(prev => ({
      ...prev,
      segments: prev.segments.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Disc className="w-4 h-4 text-amber-400" />
            দৈনিক স্পিন চাকা ও টাইমার (Daily Spin Wheel)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            স্পিন কুলডাউন (ঘণ্টা), VIP পয়েন্ট, শিরোনাম এবং হুইলের প্রতিটি বক্স যোগ, পরিবর্তন বা বাতিল করুন।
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
            type="submit"
            disabled={saving || uploading}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {saving ? 'সেভ হচ্ছে...' : 'স্পিন সেভ করুন'}
          </button>
        </div>
      </div>

      {/* General Spin Config */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <div className="text-sm font-semibold text-white">দৈনিক স্পিন সেকশন চালু রাখুন</div>
            <div className="text-xs text-slate-400">হোমপেজের একদম উপরের দৈনিক স্পিন কার্ড চালু বা বন্ধ করুন।</div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={e => setDraft(prev => ({ ...prev, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            <span className={`text-xs font-bold ${draft.isActive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {draft.isActive ? 'চালু (Active)' : 'বন্ধ (Hidden)'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-300 mb-1">টাইটেল</label>
            <input
              type="text"
              value={draft.title}
              onChange={e => setDraft(prev => ({ ...prev, title: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">কুলডাউন সময় (ঘণ্টা)</label>
            <input
              type="number"
              min={1}
              max={168}
              value={draft.cooldownHours}
              onChange={e =>
                setDraft(prev => ({
                  ...prev,
                  cooldownHours: Math.max(1, Number(e.target.value) || 24),
                }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">জয়ের VIP পয়েন্ট</label>
            <input
              type="number"
              min={0}
              max={5000}
              value={draft.winVipPoints}
              onChange={e =>
                setDraft(prev => ({
                  ...prev,
                  winVipPoints: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">হোমপেজ সাবটাইটেল</label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={e => setDraft(prev => ({ ...prev, subtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">স্পিন মডাল বিবরণ</label>
            <input
              type="text"
              value={draft.modalSubtitle}
              onChange={e => setDraft(prev => ({ ...prev, modalSubtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        {/* Spin Icon Upload */}
        <div className="space-y-2">
          <label className="block text-xs text-slate-300">স্পিন হুইল থাম্বনেইল ছবি</label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={draft.image}
              onChange={e => setDraft(prev => ({ ...prev, image: e.target.value }))}
              className="flex-1 bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
            <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              {uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageFile}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Segments / Boxes Editor */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              চাকার বক্স / রিওয়ার্ড সেগমেন্টসমূহ ({draft.segments.length}টি)
            </h3>
            <p className="text-[11px] text-slate-400">
              অ্যাঙ্গেল ওজন অনুযায়ী চাকা স্বয়ংক্রিয়ভাবে ৩৬০° অনুপাতে ভাগ হবে।
            </p>
          </div>
          <button
            type="button"
            onClick={addSegment}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            নতুন বক্স যোগ করুন
          </button>
        </div>

        <div className="space-y-3">
          {draft.segments.map((seg, idx) => (
            <div
              key={seg.id || idx}
              className="p-3.5 rounded-xl bg-[#0B1120] border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-xs font-bold text-white">বক্স #{idx + 1}</span>
                </div>
                <button
                  type="button"
                  disabled={draft.segments.length <= 2}
                  onClick={() => removeSegment(idx)}
                  className="px-2 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 disabled:opacity-30 border border-rose-500/30 text-rose-300 hover:text-white text-[11px] inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  বাতিল
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">চাকায় লেখা (Wheel)</label>
                  <input
                    type="text"
                    value={seg.wheelText}
                    onChange={e => updateSegment(idx, 'wheelText', e.target.value)}
                    className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">পূর্ণ লেবেল</label>
                  <input
                    type="text"
                    value={seg.label}
                    onChange={e => updateSegment(idx, 'label', e.target.value)}
                    className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">ধরন (Type)</label>
                  <select
                    value={seg.type}
                    onChange={e =>
                      updateSegment(idx, 'type', e.target.value as DailySpinSegmentConfig['type'])
                    }
                    className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                  >
                    {SEGMENT_TYPES.map(t => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">পরিমাণ (৳)</label>
                  <input
                    type="number"
                    min={0}
                    value={seg.amount}
                    onChange={e =>
                      updateSegment(idx, 'amount', Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">অ্যাঙ্গেল ওজন</label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={seg.angle}
                    onChange={e =>
                      updateSegment(idx, 'angle', Math.max(5, Number(e.target.value) || 15))
                    }
                    className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white tabular-nums outline-none"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] text-slate-400 mb-1">রং</label>
                    <input
                      type="color"
                      value={seg.color}
                      onChange={e => updateSegment(idx, 'color', e.target.value)}
                      className="w-full h-8 rounded bg-[#111827] border border-slate-700 cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] text-slate-400 mb-1">টেক্সট</label>
                    <input
                      type="color"
                      value={seg.textColor}
                      onChange={e => updateSegment(idx, 'textColor', e.target.value)}
                      className="w-full h-8 rounded bg-[#111827] border border-slate-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seg.canWin}
                    onChange={e => updateSegment(idx, 'canWin', e.target.checked)}
                    className="rounded border-slate-700 bg-[#111827] text-amber-500"
                  />
                  জেতার যোগ্য (Can Win)
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(seg.isSmallBox)}
                    onChange={e => updateSegment(idx, 'isSmallBox', e.target.checked)}
                    className="rounded border-slate-700 bg-[#111827] text-amber-500"
                  />
                  ছোট জ্যাকপট বক্স
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
