import React, { useEffect, useState } from 'react';
import { Gift, RotateCcw, Save, Upload, Users } from 'lucide-react';
import type { ReferralFeatureConfig } from '../../types';

interface ReferralFeatureEditorProps {
  config: ReferralFeatureConfig;
  saving: boolean;
  onSave: (next: ReferralFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}

export const ReferralFeatureEditor: React.FC<ReferralFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
  onUploadImage,
}) => {
  const [draft, setDraft] = useState<ReferralFeatureConfig>(config);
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

  const updateTier = (idx: number, field: 'rangeLabel' | 'percent' | 'subLabel', value: string) => {
    setDraft(prev => {
      const nextTiers = [...prev.tiers];
      const existing = nextTiers[idx] || { rangeLabel: '', percent: 30, subLabel: '' };
      nextTiers[idx] = {
        ...existing,
        [field]: field === 'percent' ? Math.max(0, Math.min(100, Number(value) || 0)) : value,
      };
      return { ...prev, tiers: nextTiers };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
      {/* Header & Actions */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            রেফার বোনাস সিস্টেম (Referral Box & Tiers)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            হোমপেজের রেফার বক্স, কমিশনের শতাংশ, বক্স পুরস্কার ও ৩টি লেভেল এখানেই পরিবর্তন করুন।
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
            {saving ? 'সেভ হচ্ছে...' : 'পরিবর্তন সেভ করুন'}
          </button>
        </div>
      </div>

      {/* Activation + Numeric Settings */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <div className="text-sm font-semibold text-white">হোমপেজে রেফার বক্স চালু রাখুন</div>
            <div className="text-xs text-slate-400">বন্ধ করলে সাইট থেকে রেফার বক্স সেকশনটি হাইড হয়ে যাবে।</div>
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">সর্বোচ্চ কমিশন (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={draft.maxCommissionPercent}
              onChange={e =>
                setDraft(prev => ({ ...prev, maxCommissionPercent: Number(e.target.value) || 0 }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">বক্স পুরস্কার পরিমাণ (৳)</label>
            <input
              type="number"
              min={0}
              value={draft.boxRewardAmount}
              onChange={e =>
                setDraft(prev => ({ ...prev, boxRewardAmount: Number(e.target.value) || 0 }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">লক্ষ্যমাত্রা (কতজন রেফার)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={draft.targetReferrals}
              onChange={e =>
                setDraft(prev => ({ ...prev, targetReferrals: Math.max(1, Number(e.target.value) || 1) }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-sm text-white tabular-nums outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">হোমপেজ বার টাইটেল</label>
            <input
              type="text"
              value={draft.title}
              onChange={e => setDraft(prev => ({ ...prev, title: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">হাইলাইট টেক্সট</label>
            <input
              type="text"
              value={draft.highlightText}
              onChange={e => setDraft(prev => ({ ...prev, highlightText: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">মডাল শিরোনাম</label>
            <input
              type="text"
              value={draft.modalTitle}
              onChange={e => setDraft(prev => ({ ...prev, modalTitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">মডাল হেডলাইন</label>
            <input
              type="text"
              value={draft.modalHeadline}
              onChange={e => setDraft(prev => ({ ...prev, modalHeadline: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">বিস্তারিত বিবরণ (Modal Subtitle)</label>
          <textarea
            rows={2}
            value={draft.modalSubtitle}
            onChange={e => setDraft(prev => ({ ...prev, modalSubtitle: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>

        {/* Artwork URL + Upload */}
        <div className="space-y-2">
          <label className="block text-xs text-slate-300">রেফার বক্স ছবি (URL বা আপলোড)</label>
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
          {draft.image && (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={draft.image}
                alt="Referral Preview"
                className="w-16 h-16 rounded-xl object-cover border border-slate-700 bg-slate-900"
              />
              <span className="text-[11px] text-slate-400">রেফার বক্স থাম্বনেইল প্রিভিউ</span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Tiers Editor */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">রেফার কমিশন টায়ারসমূহ (৩টি ধাপ)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {draft.tiers.slice(0, 3).map((tier, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-[#0B1120] border border-slate-800 space-y-2.5">
              <div className="text-[11px] font-bold text-amber-400">টায়ার #{idx + 1}</div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">রেফার সংখ্যা রেঞ্জ</label>
                <input
                  type="text"
                  value={tier.rangeLabel}
                  onChange={e => updateTier(idx, 'rangeLabel', e.target.value)}
                  className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">কমিশন (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={tier.percent}
                  onChange={e => updateTier(idx, 'percent', e.target.value)}
                  className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">নিচের লেখা</label>
                <input
                  type="text"
                  value={tier.subLabel}
                  onChange={e => updateTier(idx, 'subLabel', e.target.value)}
                  className="w-full bg-[#111827] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
