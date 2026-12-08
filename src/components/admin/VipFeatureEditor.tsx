import React, { useEffect, useState } from 'react';
import { Crown, RotateCcw, Save } from 'lucide-react';
import type { VipFeatureConfig, VipTierAdminConfig } from '../../types';

interface VipFeatureEditorProps {
  config: VipFeatureConfig;
  saving: boolean;
  onSave: (next: VipFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
}

export const VipFeatureEditor: React.FC<VipFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
}) => {
  const [draft, setDraft] = useState<VipFeatureConfig>(config);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const updateTier = (idx: number, patch: Partial<VipTierAdminConfig>) => {
    setDraft(prev => {
      const nextTiers = [...prev.tiers];
      nextTiers[idx] = { ...nextTiers[idx], ...patch };
      return { ...prev, tiers: nextTiers };
    });
  };

  return (
    <form
      onSubmit={async e => {
        e.preventDefault();
        await onSave(draft);
      }}
      className="space-y-5 max-w-5xl"
    >
      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            VIP ক্লাব, র‍্যাঙ্ক ও ক্যাশব্যাক সেক্টর
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            ৫টি VIP লেভেলের পয়েন্ট সীমা, ক্যাশব্যাক %, উত্তোলন সীমা এবং সুবিধাসমূহ নির্ধারণ করুন।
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
            {saving ? 'সেভ হচ্ছে...' : 'VIP কনফিগ সেভ'}
          </button>
        </div>
      </div>

      {/* Club Info */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.isActive}
            onChange={e => setDraft(p => ({ ...p, isActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
          />
          VIP প্রোগ্রাম ও টায়ার মডাল চালু রাখুন
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">VIP ক্লাব শিরোনাম</label>
            <input
              type="text"
              value={draft.clubTitle}
              onChange={e => setDraft(p => ({ ...p, clubTitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">সাবটাইটেল</label>
            <input
              type="text"
              value={draft.clubSubtitle}
              onChange={e => setDraft(p => ({ ...p, clubSubtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">পয়েন্ট অর্জনের নিয়ম লেখা</label>
            <input
              type="text"
              value={draft.earnRuleLabel}
              onChange={e => setDraft(p => ({ ...p, earnRuleLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">১ VIP পয়েন্টের ডিপোজিট হার (৳)</label>
            <input
              type="number"
              min={1}
              value={draft.pointsPerDepositUnit}
              onChange={e =>
                setDraft(p => ({
                  ...p,
                  pointsPerDepositUnit: Math.max(1, Number(e.target.value) || 20),
                }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-300 font-bold tabular-nums outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tiers List */}
      <div className="space-y-3">
        {draft.tiers.map((tier, idx) => (
          <div
            key={tier.tier || idx}
            className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                  {tier.tier}
                </span>
                <span className="text-xs text-slate-400">সর্বনিম্ন {tier.minPoints} pts</span>
              </div>
              <span className="text-xs font-semibold text-emerald-400">{tier.cashback}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">মিনিমাম পয়েন্ট</label>
                <input
                  type="number"
                  min={0}
                  value={tier.minPoints}
                  onChange={e =>
                    updateTier(idx, { minPoints: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">পরবর্তী টায়ার পয়েন্ট (ঐচ্ছিক)</label>
                <input
                  type="number"
                  min={0}
                  value={tier.nextTierPoints ?? ''}
                  onChange={e =>
                    updateTier(idx, {
                      nextTierPoints: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="সর্বোচ্চ লেভেল হলে খালি"
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">ক্যাশব্যাক লেবেল</label>
                <input
                  type="text"
                  value={tier.cashback}
                  onChange={e => updateTier(idx, { cashback: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">পয়েন্ট রেঞ্জ টেক্সট</label>
                <input
                  type="text"
                  value={tier.pointsRange}
                  onChange={e => updateTier(idx, { pointsRange: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">উইথড্র স্পিড</label>
                <input
                  type="text"
                  value={tier.withdrawalSpeed}
                  onChange={e => updateTier(idx, { withdrawalSpeed: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">সর্বোচ্চ দৈনিক উইথড্র</label>
                <input
                  type="text"
                  value={tier.maxWithdrawal}
                  onChange={e => updateTier(idx, { maxWithdrawal: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-400 mb-1">VIP ম্যানেজার স্ট্যাটাস</label>
                <input
                  type="text"
                  value={tier.vipManager}
                  onChange={e => updateTier(idx, { vipManager: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  সুবিধাসমূহ (প্রতি লাইনে একটি)
                </label>
                <textarea
                  rows={3}
                  value={tier.perks.join('\n')}
                  onChange={e =>
                    updateTier(idx, {
                      perks: e.target.value
                        .split('\n')
                        .map(s => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  সংক্ষিপ্ত বেনিফিট সারাংশ
                </label>
                <textarea
                  rows={3}
                  value={tier.benefits}
                  onChange={e => updateTier(idx, { benefits: e.target.value })}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
};
