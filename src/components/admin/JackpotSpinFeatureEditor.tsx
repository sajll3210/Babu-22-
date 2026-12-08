import React, { useEffect, useState } from 'react';
import { Disc, Edit3, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import type { JackpotSpinFeatureConfig, JackpotSpinSegmentConfig } from '../../types';

interface JackpotSpinFeatureEditorProps {
  config: JackpotSpinFeatureConfig;
  saving: boolean;
  onSave: (next: JackpotSpinFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}

export const JackpotSpinFeatureEditor: React.FC<JackpotSpinFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
  onUploadImage,
}) => {
  const [draft, setDraft] = useState<JackpotSpinFeatureConfig>(config);
  const [uploading, setUploading] = useState(false);
  const [chipInput, setChipInput] = useState('');

  // Segment Modal
  const [segModalOpen, setSegModalOpen] = useState(false);
  const [editingSegIdx, setEditingSegIdx] = useState<number | null>(null);
  const [segForm, setSegForm] = useState<JackpotSpinSegmentConfig>({
    id: '',
    label: '৳1,000',
    wheelText: '৳1,000',
    amount: 1000,
    type: 'jackpot_cash',
    color: '#d97706',
    textColor: '#ffffff',
    canWin: true,
    angle: 30,
  });

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleUploadWheelImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setDraft(prev => ({ ...prev, wheelImage: url }));
    } finally {
      setUploading(false);
    }
  };

  const openAddSegment = () => {
    setEditingSegIdx(null);
    setSegForm({
      id: `jseg-${Date.now()}`,
      label: '৳5,000',
      wheelText: '৳5,000',
      amount: 5000,
      type: 'jackpot_cash',
      color: '#eab308',
      textColor: '#0f172a',
      canWin: true,
      angle: 30,
    });
    setSegModalOpen(true);
  };

  const openEditSegment = (idx: number, seg: JackpotSpinSegmentConfig) => {
    setEditingSegIdx(idx);
    setSegForm({ ...seg });
    setSegModalOpen(true);
  };

  const handleSaveSegmentModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!segForm.label.trim()) return;
    const nextSegs = [...draft.segments];
    if (editingSegIdx !== null) nextSegs[editingSegIdx] = { ...segForm };
    else nextSegs.push({ ...segForm });
    const next = { ...draft, segments: nextSegs };
    setDraft(next);
    setSegModalOpen(false);
    await onSave(next);
  };

  const addPreviewChip = () => {
    const clean = chipInput.trim();
    if (!clean || draft.previewPrizes.includes(clean)) return;
    setDraft(p => ({ ...p, previewPrizes: [...p.previewPrizes, clean] }));
    setChipInput('');
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Disc className="w-4 h-4 text-amber-400" />
            জ্যাকপট মেগা হুইল স্পিন সেক্টর
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            সর্বনিম্ন ডিপোজিট শর্ত, কুলডাউন সময়, VIP বোনাস এবং হুইল সেগমেন্টগুলো নিয়ন্ত্রণ করুন।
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
            disabled={saving || uploading}
            onClick={() => onSave(draft)}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {saving ? 'সেভ হচ্ছে...' : 'জ্যাকপট স্পিন সেভ'}
          </button>
        </div>
      </div>

      {/* Main Parameters */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.isActive}
            onChange={e => setDraft(p => ({ ...p, isActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
          />
          জ্যাকপট মেগা হুইল সেকশন চালু রাখুন (Active)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">সেকশন ব্যাজ</label>
            <input
              type="text"
              value={draft.badgeLabel}
              onChange={e => setDraft(p => ({ ...p, badgeLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">সর্বনিম্ন ডিপোজিট শর্ত (৳)</label>
            <input
              type="number"
              min={0}
              value={draft.minDepositRequired}
              onChange={e =>
                setDraft(p => ({ ...p, minDepositRequired: Math.max(0, Number(e.target.value) || 0) }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-300 font-bold tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">স্পিন কুলডাউন (ঘণ্টা)</label>
            <input
              type="number"
              min={1}
              max={168}
              value={draft.cooldownHours}
              onChange={e =>
                setDraft(p => ({ ...p, cooldownHours: Math.max(1, Number(e.target.value) || 24) }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">জিতলে VIP পয়েন্ট</label>
            <input
              type="number"
              min={0}
              value={draft.winVipPoints}
              onChange={e =>
                setDraft(p => ({ ...p, winVipPoints: Math.max(0, Number(e.target.value) || 0) }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-emerald-300 font-bold tabular-nums outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">হোম কার্ড শিরোনাম</label>
            <input
              type="text"
              value={draft.title}
              onChange={e => setDraft(p => ({ ...p, title: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">হোম কার্ড সাবটাইটেল</label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={e => setDraft(p => ({ ...p, subtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">স্পিন মডাল শিরোনাম</label>
            <input
              type="text"
              value={draft.modalTitle}
              onChange={e => setDraft(p => ({ ...p, modalTitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">স্পিন মডাল সাবটাইটেল</label>
            <input
              type="text"
              value={draft.modalSubtitle}
              onChange={e => setDraft(p => ({ ...p, modalSubtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-slate-300">চাকার ব্যাকগ্রাউন্ড/থাম্বনেইল ছবি</label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={draft.wheelImage}
              onChange={e => setDraft(p => ({ ...p, wheelImage: e.target.value }))}
              className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
            <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              {uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleUploadWheelImage}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Preview Prize Chips */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <label className="block text-xs text-slate-300">প্রিভিউ প্রাইজ চিপস</label>
          <div className="flex flex-wrap gap-1.5">
            {draft.previewPrizes.map((chip, idx) => (
              <span
                key={`${chip}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1120] border border-slate-700 text-xs text-amber-300 font-semibold"
              >
                {chip}
                <button
                  type="button"
                  onClick={() =>
                    setDraft(p => ({
                      ...p,
                      previewPrizes: p.previewPrizes.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-slate-400 hover:text-rose-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={chipInput}
              onChange={e => setChipInput(e.target.value)}
              placeholder="নতুন প্রাইজ যেমন ৳50,000"
              className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
            />
            <button
              type="button"
              onClick={addPreviewChip}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white"
            >
              যোগ
            </button>
          </div>
        </div>
      </div>

      {/* Wheel Segments Manager */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">
            জ্যাকপট হুইল সেগমেন্ট তালিকা ({draft.segments.length})
          </h3>
          <button
            type="button"
            onClick={openAddSegment}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            নতুন সেগমেন্ট
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {draft.segments.map((seg, idx) => (
            <div
              key={seg.id || idx}
              className="p-3 rounded-xl border border-slate-800 bg-[#0B1120] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{seg.label}</div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    ৳{seg.amount.toLocaleString('en-US')} · {seg.type}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const nextSegs = [...draft.segments];
                    nextSegs[idx] = { ...seg, canWin: !seg.canWin };
                    const next = { ...draft, segments: nextSegs };
                    setDraft(next);
                    await onSave(next);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    seg.canWin
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {seg.canWin ? 'Win On' : 'Win Off'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditSegment(idx, seg)}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const next = {
                      ...draft,
                      segments: draft.segments.filter((_, i) => i !== idx),
                    };
                    setDraft(next);
                    await onSave(next);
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

      {/* Add/Edit Segment Modal */}
      {segModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSegmentModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingSegIdx !== null ? 'হুইল সেগমেন্ট এডিট' : 'নতুন হুইল সেগমেন্ট'}
              </h3>
              <button
                type="button"
                onClick={() => setSegModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">প্রাইজ শিরোনাম *</label>
                <input
                  type="text"
                  required
                  value={segForm.label}
                  onChange={e => setSegForm(f => ({ ...f, label: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">চাকায় লেখা (Wheel Text)</label>
                <input
                  type="text"
                  value={segForm.wheelText}
                  onChange={e => setSegForm(f => ({ ...f, wheelText: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">টাকার পরিমাণ</label>
                <input
                  type="number"
                  min={0}
                  value={segForm.amount}
                  onChange={e =>
                    setSegForm(f => ({ ...f, amount: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">ধরণ</label>
                <select
                  value={segForm.type}
                  onChange={e =>
                    setSegForm(f => ({
                      ...f,
                      type: e.target.value as JackpotSpinSegmentConfig['type'],
                    }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2 py-2 text-xs text-white outline-none"
                >
                  <option value="jackpot_cash">Jackpot Cash</option>
                  <option value="good_luck">Good Luck</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">কোণ (Angle)</label>
                <input
                  type="number"
                  min={8}
                  max={120}
                  value={segForm.angle}
                  onChange={e => setSegForm(f => ({ ...f, angle: Number(e.target.value) || 30 }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2 py-2 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">ব্যাকগ্রাউন্ড রঙ</label>
                <input
                  type="color"
                  value={segForm.color}
                  onChange={e => setSegForm(f => ({ ...f, color: e.target.value }))}
                  className="w-full h-9 bg-[#0B1120] border border-slate-700 rounded-lg p-1 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">টেক্সট রঙ</label>
                <input
                  type="color"
                  value={segForm.textColor}
                  onChange={e => setSegForm(f => ({ ...f, textColor: e.target.value }))}
                  className="w-full h-9 bg-[#0B1120] border border-slate-700 rounded-lg p-1 cursor-pointer"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={segForm.canWin}
                onChange={e => setSegForm(f => ({ ...f, canWin: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
              />
              এই সেগমেন্টে জেতা সম্ভব (Win Allowed)
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSegModalOpen(false)}
                className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving}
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
