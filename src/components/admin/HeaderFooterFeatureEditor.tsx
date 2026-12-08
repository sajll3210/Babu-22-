import React, { useEffect, useState } from 'react';
import { LayoutTemplate, Plus, RotateCcw, Save, X } from 'lucide-react';
import type { HeaderFooterFeatureConfig } from '../../types';

interface HeaderFooterFeatureEditorProps {
  config: HeaderFooterFeatureConfig;
  saving: boolean;
  onSave: (next: HeaderFooterFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
}

export const HeaderFooterFeatureEditor: React.FC<HeaderFooterFeatureEditorProps> = ({
  config,
  saving,
  onSave,
  onRestoreDefaults,
}) => {
  const [draft, setDraft] = useState<HeaderFooterFeatureConfig>(config);
  const [badgeInput, setBadgeInput] = useState('');

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const addPaymentBadge = () => {
    const clean = badgeInput.trim();
    if (!clean || draft.paymentBadges.includes(clean)) return;
    setDraft(p => ({ ...p, paymentBadges: [...p.paymentBadges, clean] }));
    setBadgeInput('');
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
            <LayoutTemplate className="w-4 h-4 text-amber-400" />
            ব্র্যান্ডিং, হেডার, মোবাইল ন্যাভ ও ফুটার সেক্টর
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            সাইটের লোগো নাম, টুলবার আইকন, গেমস শিরোনাম, মোবাইল বটম মেনু ও ফুটার টেক্সট নিয়ন্ত্রণ করুন।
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
            {saving ? 'সেভ হচ্ছে...' : 'হেডার ও ফুটার সেভ'}
          </button>
        </div>
      </div>

      {/* Brand & Top Toolbar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
          হেডার ব্র্যান্ডিং ও টপ টুলবার
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">ব্র্যান্ড নাম (১ম অংশ)</label>
            <input
              type="text"
              value={draft.brandName}
              onChange={e => setDraft(p => ({ ...p, brandName: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">ব্র্যান্ড অ্যাকসেন্ট (২য় অংশ)</label>
            <input
              type="text"
              value={draft.brandAccent}
              onChange={e => setDraft(p => ({ ...p, brandAccent: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-300 font-bold outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">ব্র্যান্ড ট্যাগলাইন</label>
            <input
              type="text"
              value={draft.brandTagline}
              onChange={e => setDraft(p => ({ ...p, brandTagline: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">সাপোর্ট বাটন লেখা</label>
            <input
              type="text"
              value={draft.supportBtnLabel}
              onChange={e => setDraft(p => ({ ...p, supportBtnLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-2">
          {(
            [
              ['showClockInToolbar', 'লাইভ ঘড়ি (Clock)'],
              ['showLanguageToggle', 'ভাষা বাটন (বাংলা)'],
              ['showPwaInstall', 'অ্যাপ ইনস্টল বাটন'],
              ['showAudioToggle', 'সাউন্ড টগল'],
              ['showThemeToggle', 'ডার্ক/লাইট থিম বাটন'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={draft[key]}
                onChange={e => setDraft(p => ({ ...p, [key]: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Games Catalog & Mobile Bottom Nav */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
          গেমস ক্যাটালগ হেডার ও মোবাইল বটম নেভিগেশন
        </h3>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.gamesSectionActive}
              onChange={e => setDraft(p => ({ ...p, gamesSectionActive: e.target.checked }))}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            হোমপেজ গেমস ক্যাটালগ সেকশন চালু
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.mobileNavActive}
              onChange={e => setDraft(p => ({ ...p, mobileNavActive: e.target.checked }))}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            মোবাইল বটম ন্যাভিগেশন বার চালু
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">গেমস সেকশন শিরোনাম</label>
            <input
              type="text"
              value={draft.gamesSectionTitle}
              onChange={e => setDraft(p => ({ ...p, gamesSectionTitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">গেমস সেকশন সাবটাইটেল</label>
            <input
              type="text"
              value={draft.gamesSectionSubtitle}
              onChange={e => setDraft(p => ({ ...p, gamesSectionSubtitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
          {(
            [
              ['mobileNavHomeLabel', 'বাটন ১ (হোম)'],
              ['mobileNavSlotsLabel', 'বাটন ২ (স্লটস)'],
              ['mobileNavSpinLabel', 'বাটন ৩ (স্পিন)'],
              ['mobileNavDepositLabel', 'বাটন ৪ (ডিপোজিট)'],
              ['mobileNavProfileLabel', 'বাটন ৫ (প্রোফাইল)'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
              <input
                type="text"
                value={draft[key]}
                onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Footer Settings */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">ফুটার কনফিগারেশন</h3>
          <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.footerActive}
              onChange={e => setDraft(p => ({ ...p, footerActive: e.target.checked }))}
              className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
            />
            ফুটার দেখান
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">পেমেন্ট পার্টনার শিরোনাম</label>
            <input
              type="text"
              value={draft.paymentBadgesTitle}
              onChange={e => setDraft(p => ({ ...p, paymentBadgesTitle: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">SSL ব্যাজ</label>
            <input
              type="text"
              value={draft.sslLabel}
              onChange={e => setDraft(p => ({ ...p, sslLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">RNG ব্যাজ</label>
            <input
              type="text"
              value={draft.rngLabel}
              onChange={e => setDraft(p => ({ ...p, rngLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">বয়স ব্যাজ (18+)</label>
            <input
              type="text"
              value={draft.responsibleAgeBadge}
              onChange={e => setDraft(p => ({ ...p, responsibleAgeBadge: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">পেমেন্ট ব্যাজ চিপস</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {draft.paymentBadges.map((b, idx) => (
              <span
                key={`${b}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1120] border border-slate-700 text-xs text-slate-200"
              >
                {b}
                <button
                  type="button"
                  onClick={() =>
                    setDraft(p => ({
                      ...p,
                      paymentBadges: p.paymentBadges.filter((_, i) => i !== idx),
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
              value={badgeInput}
              onChange={e => setBadgeInput(e.target.value)}
              placeholder="যেমন: Crypto USDT"
              className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
            />
            <button
              type="button"
              onClick={addPaymentBadge}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              যোগ
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">সতর্কবার্তা (Responsible Gaming)</label>
          <textarea
            rows={2}
            value={draft.responsibleGamingText}
            onChange={e => setDraft(p => ({ ...p, responsibleGamingText: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs text-slate-300 mb-1">কপিরাইট টেক্সট</label>
            <input
              type="text"
              value={draft.footerCopyrightText}
              onChange={e => setDraft(p => ({ ...p, footerCopyrightText: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">শর্তাবলী লিংক</label>
            <input
              type="text"
              value={draft.termsLabel}
              onChange={e => setDraft(p => ({ ...p, termsLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">প্রাইভেসি লিংক</label>
            <input
              type="text"
              value={draft.privacyLabel}
              onChange={e => setDraft(p => ({ ...p, privacyLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">সাপোর্ট লিংক</label>
            <input
              type="text"
              value={draft.supportFooterLabel}
              onChange={e => setDraft(p => ({ ...p, supportFooterLabel: e.target.value }))}
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
