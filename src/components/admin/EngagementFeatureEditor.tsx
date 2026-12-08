import React, { useEffect, useState } from 'react';
import {
  Bell,
  Edit3,
  Gift,
  Headphones,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import type {
  ExtrasFeatureConfig,
  JackpotFeatureConfig,
  NotificationFeedItemConfig,
} from '../../types';

const NOTIF_ACTIONS: Array<{
  value: NonNullable<NotificationFeedItemConfig['actionType']>;
  label: string;
}> = [
  { value: 'none', label: 'কোনো বাটন নেই' },
  { value: 'deposit', label: 'ডিপোজিট মডাল' },
  { value: 'fortune_tiger', label: 'Fortune Tiger গেম' },
  { value: 'fortune_gems_3', label: 'Fortune Gems 3 গেম' },
  { value: 'plinko', label: 'Plinko গেম' },
  { value: 'spin', label: 'দৈনিক স্পিন' },
];

export const JackpotPoolFeatureEditor: React.FC<{
  config: JackpotFeatureConfig;
  saving: boolean;
  onSave: (next: JackpotFeatureConfig) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onUploadImage: (file: File) => Promise<string | null>;
}> = ({ config, saving, onSave, onRestoreDefaults, onUploadImage }) => {
  const [draft, setDraft] = useState<JackpotFeatureConfig>(config);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleUploadPoster = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setDraft(prev => ({ ...prev, winnersPosterImage: url }));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={async e => {
        e.preventDefault();
        await onSave(draft);
      }}
      className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 max-w-5xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            গ্র্যান্ড জ্যাকপট টিকার ও Top 50 উইনার্স সেক্টর
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            হোমপেজের লাইভ জ্যাকপট প্রাইজপুল ও Top 50 উইনার্স পোস্টার ছবি ও লেখা আলাদাভাবে কন্ট্রোল করুন।
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onRestoreDefaults}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ডিফল্ট রিস্টোর
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'সেভ হচ্ছে...' : 'জ্যাকপট সেভ করুন'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.tickerActive}
            onChange={e => setDraft(p => ({ ...p, tickerActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
          />
          লাইভ জ্যাকপট টিকার বার চালু
        </label>
        <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.winnersActive}
            onChange={e => setDraft(p => ({ ...p, winnersActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
          />
          Top 50 উইনার্স তালিকা চালু
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">টিকার বাম শিরোনাম</label>
          <input
            type="text"
            value={draft.tickerLeftLabel}
            onChange={e => setDraft(p => ({ ...p, tickerLeftLabel: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">গ্র্যান্ড জ্যাকপট অ্যামাউন্ট</label>
          <input
            type="text"
            value={draft.grandJackpotAmountText}
            onChange={e => setDraft(p => ({ ...p, grandJackpotAmountText: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-300 font-mono font-bold outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">টিকার ডান ১ম লেখা</label>
          <input
            type="text"
            value={draft.tickerRightPrimary}
            onChange={e => setDraft(p => ({ ...p, tickerRightPrimary: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">টিকার ডান ২য় লেখা</label>
          <input
            type="text"
            value={draft.tickerRightSecondary}
            onChange={e => setDraft(p => ({ ...p, tickerRightSecondary: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">উইনার্স শিরোনাম</label>
          <input
            type="text"
            value={draft.winnersTitle}
            onChange={e => setDraft(p => ({ ...p, winnersTitle: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">মোট পুরস্কার লেবেল</label>
          <input
            type="text"
            value={draft.winnersTotalPrizeLabel}
            onChange={e => setDraft(p => ({ ...p, winnersTotalPrizeLabel: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">সর্বোচ্চ জয় লেবেল</label>
          <input
            type="text"
            value={draft.winnersMaxWinLabel}
            onChange={e => setDraft(p => ({ ...p, winnersMaxWinLabel: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">নিচের নোট</label>
          <input
            type="text"
            value={draft.winnersFooterNote}
            onChange={e => setDraft(p => ({ ...p, winnersFooterNote: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-slate-300">উইনার্স তালিকা পোস্টার ছবি</label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={draft.winnersPosterImage}
            onChange={e => setDraft(p => ({ ...p, winnersPosterImage: e.target.value }))}
            className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
          <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            {uploading ? 'আপলোড হচ্ছে...' : 'পোস্টার আপলোড'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleUploadPoster}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </form>
  );
};

export const NotificationsBonusEditor: React.FC<{
  extras: ExtrasFeatureConfig;
  saving: boolean;
  onSaveExtras: (next: ExtrasFeatureConfig) => Promise<void>;
  onRestoreExtras: () => Promise<void>;
}> = ({ extras, saving, onSaveExtras, onRestoreExtras }) => {
  const [draft, setDraft] = useState<ExtrasFeatureConfig>(extras);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [editingNotifIdx, setEditingNotifIdx] = useState<number | null>(null);
  const [notifForm, setNotifForm] = useState<NotificationFeedItemConfig>({
    id: '',
    badge: 'UPDATE',
    title: '',
    time: 'এখনই',
    content: '',
    actionText: '',
    actionType: 'none',
    isActive: true,
  });

  useEffect(() => {
    setDraft(extras);
  }, [extras]);

  const openAddNotif = () => {
    setEditingNotifIdx(null);
    setNotifForm({
      id: `notif-${Date.now()}`,
      badge: 'NEW',
      title: '',
      time: 'এখনই',
      content: '',
      actionText: '',
      actionType: 'none',
      isActive: true,
    });
    setNotifModalOpen(true);
  };

  const openEditNotif = (idx: number, n: NotificationFeedItemConfig) => {
    setEditingNotifIdx(idx);
    setNotifForm({ ...n, actionText: n.actionText || '', actionType: n.actionType || 'none' });
    setNotifModalOpen(true);
  };

  const handleSaveNotifModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifForm.title.trim()) return;
    const nextList = [...draft.notifications];
    const clean: NotificationFeedItemConfig = {
      ...notifForm,
      actionText: notifForm.actionText?.trim() || undefined,
    };
    if (editingNotifIdx !== null) nextList[editingNotifIdx] = clean;
    else nextList.unshift(clean);
    const next = { ...draft, notifications: nextList };
    setDraft(next);
    setNotifModalOpen(false);
    await onSaveExtras(next);
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <form
        onSubmit={async e => {
          e.preventDefault();
          await onSaveExtras(draft);
        }}
        className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Gift className="w-4 h-4 text-amber-400" />
              ওয়েলকাম বোনাস ও নোটিফিকেশন সেক্টর
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              নতুন রেজিস্ট্রেশনে স্বাগতম বোনাস, VIP পয়েন্ট ও নোটিফিকেশন ফিড পরিচালনা করুন।
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onRestoreExtras}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ডিফল্ট
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              সেভ করুন
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.notificationsActive !== false}
            onChange={e => setDraft(p => ({ ...p, notificationsActive: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
          />
          নোটিফিকেশন বেল ও ফিড চালু রাখুন
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">নতুন ইউজার ওয়েলকাম বোনাস (৳)</label>
            <input
              type="number"
              min={0}
              value={draft.welcomeBonusAmount}
              onChange={e =>
                setDraft(p => ({ ...p, welcomeBonusAmount: Number(e.target.value) || 0 }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">নতুন ইউজার ওয়েলকাম VIP পয়েন্ট</label>
            <input
              type="number"
              min={0}
              value={draft.welcomeBonusVipPoints}
              onChange={e =>
                setDraft(p => ({ ...p, welcomeBonusVipPoints: Number(e.target.value) || 0 }))
              }
              className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
            />
          </div>
        </div>
      </form>

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              নোটিফিকেশন ও অফার ফিড ({draft.notifications.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={openAddNotif}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            নতুন নোটিফিকেশন
          </button>
        </div>

        <div className="space-y-2.5">
          {draft.notifications.map((n, idx) => (
            <div
              key={n.id || idx}
              className={`p-3 rounded-xl border bg-[#0B1120] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.isActive ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                    {n.badge}
                  </span>
                  <span className="text-[11px] text-slate-500">{n.time}</span>
                </div>
                <div className="text-xs font-bold text-white">{n.title}</div>
                <p className="text-[11px] text-slate-400 line-clamp-1">{n.content}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const nextList = [...draft.notifications];
                    nextList[idx] = { ...n, isActive: !n.isActive };
                    const next = { ...draft, notifications: nextList };
                    setDraft(next);
                    await onSaveExtras(next);
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                    n.isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {n.isActive ? 'চালু' : 'বন্ধ'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditNotif(idx, n)}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const next = {
                      ...draft,
                      notifications: draft.notifications.filter((_, i) => i !== idx),
                    };
                    setDraft(next);
                    await onSaveExtras(next);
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

      {notifModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveNotifModal}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingNotifIdx !== null ? 'নোটিফিকেশন এডিট' : 'নতুন নোটিফিকেশন যোগ'}
              </h3>
              <button
                type="button"
                onClick={() => setNotifModalOpen(false)}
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
                  value={notifForm.badge}
                  onChange={e => setNotifForm(f => ({ ...f, badge: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">সময় লেবেল</label>
                <input
                  type="text"
                  value={notifForm.time}
                  onChange={e => setNotifForm(f => ({ ...f, time: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">শিরোনাম *</label>
              <input
                type="text"
                required
                value={notifForm.title}
                onChange={e => setNotifForm(f => ({ ...f, title: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">বিবরণ *</label>
              <textarea
                rows={3}
                required
                value={notifForm.content}
                onChange={e => setNotifForm(f => ({ ...f, content: e.target.value }))}
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">অ্যাকশন বাটন</label>
                <select
                  value={notifForm.actionType || 'none'}
                  onChange={e =>
                    setNotifForm(f => ({
                      ...f,
                      actionType: e.target.value as NotificationFeedItemConfig['actionType'],
                    }))
                  }
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {NOTIF_ACTIONS.map(a => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">বাটনের লেখা</label>
                <input
                  type="text"
                  value={notifForm.actionText || ''}
                  onChange={e => setNotifForm(f => ({ ...f, actionText: e.target.value }))}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setNotifModalOpen(false)}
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

export const SupportFeatureEditor: React.FC<{
  extras: ExtrasFeatureConfig;
  saving: boolean;
  onSaveExtras: (next: ExtrasFeatureConfig) => Promise<void>;
  onRestoreExtras: () => Promise<void>;
}> = ({ extras, saving, onSaveExtras, onRestoreExtras }) => {
  const [draft, setDraft] = useState<ExtrasFeatureConfig>(extras);
  const [faqInput, setFaqInput] = useState('');

  useEffect(() => {
    setDraft(extras);
  }, [extras]);

  const quickQuestions = draft.supportQuickQuestions || [];

  const addFaq = () => {
    const clean = faqInput.trim();
    if (!clean) return;
    setDraft(p => ({ ...p, supportQuickQuestions: [...(p.supportQuickQuestions || []), clean] }));
    setFaqInput('');
  };

  return (
    <form
      onSubmit={async e => {
        e.preventDefault();
        await onSaveExtras(draft);
      }}
      className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 max-w-4xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Headphones className="w-4 h-4 text-sky-400" />
            লাইভ সাপোর্ট ও চ্যাট সেক্টর
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            সাপোর্ট এজেন্ট নাম, উত্তর সময়, স্বাগত মেসেজ ও কুইক প্রশ্ন চিপস নিয়ন্ত্রণ করুন।
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onRestoreExtras}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ডিফল্ট
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'সেভ হচ্ছে...' : 'সাপোর্ট সেভ করুন'}
          </button>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
        <input
          type="checkbox"
          checked={draft.supportActive !== false}
          onChange={e => setDraft(p => ({ ...p, supportActive: e.target.checked }))}
          className="w-4 h-4 rounded border-slate-700 bg-[#0B1120] text-amber-500"
        />
        লাইভ সাপোর্ট চ্যাট ও ফ্লোটিং বাটন চালু রাখুন
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">সাপোর্ট শিরোনাম</label>
          <input
            type="text"
            value={draft.supportTitle}
            onChange={e => setDraft(p => ({ ...p, supportTitle: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">সাপোর্ট এজেন্ট নাম</label>
          <input
            type="text"
            value={draft.supportAgentName}
            onChange={e => setDraft(p => ({ ...p, supportAgentName: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">উত্তর সময় লেবেল</label>
          <input
            type="text"
            value={draft.supportResponseTimeLabel}
            onChange={e => setDraft(p => ({ ...p, supportResponseTimeLabel: e.target.value }))}
            className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-300 mb-1">
          স্বাগত মেসেজ ({'{username}'} এবং {'{agent}'} ব্যবহার করুন)
        </label>
        <input
          type="text"
          value={draft.supportWelcomeTemplate}
          onChange={e => setDraft(p => ({ ...p, supportWelcomeTemplate: e.target.value }))}
          className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
        />
      </div>

      <div className="pt-2 border-t border-slate-800 space-y-2.5">
        <label className="block text-xs text-slate-300">কুইক প্রশ্ন চিপস (Quick FAQ Buttons)</label>
        <div className="space-y-1.5">
          {quickQuestions.map((q, idx) => (
            <div
              key={`${q}-${idx}`}
              className="flex items-center justify-between gap-2 bg-[#0B1120] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200"
            >
              <span className="truncate">{q}</span>
              <button
                type="button"
                onClick={() =>
                  setDraft(p => ({
                    ...p,
                    supportQuickQuestions: quickQuestions.filter((_, i) => i !== idx),
                  }))
                }
                className="text-rose-400 hover:text-rose-300 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={faqInput}
            onChange={e => setFaqInput(e.target.value)}
            placeholder="নতুন কুইক প্রশ্ন লিখুন..."
            className="flex-1 bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
          <button
            type="button"
            onClick={addFaq}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            যোগ
          </button>
        </div>
      </div>
    </form>
  );
};
