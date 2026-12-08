import React, { useMemo, useState } from 'react';
import { Crown, Edit3, Search, Users, X } from 'lucide-react';

export interface AdminUserRecord {
  uid: string;
  username: string;
  email?: string | null;
  balance: number;
  bonusBalance: number;
  totalWon: number;
  totalBet: number;
  vipPoints: number;
  vipTier: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface PlayersAdminTabProps {
  users: AdminUserRecord[];
  loading: boolean;
  onAdjustUser: (
    uid: string,
    payload: { deltaAmount: number; vipPointsDelta: number; reason: string }
  ) => Promise<boolean>;
}

export const PlayersAdminTab: React.FC<PlayersAdminTabProps> = ({
  users,
  loading,
  onAdjustUser,
}) => {
  const [search, setSearch] = useState('');
  const [targetUser, setTargetUser] = useState<AdminUserRecord | null>(null);
  const [deltaAmount, setDeltaAmount] = useState('0');
  const [vipPointsDelta, setVipPointsDelta] = useState('0');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      u =>
        u.username.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q) ||
        (u.vipTier || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  const totalBalance = useMemo(
    () => users.reduce((sum, u) => sum + Number(u.balance || 0), 0),
    [users]
  );
  const totalVipPts = useMemo(
    () => users.reduce((sum, u) => sum + Number(u.vipPoints || 0), 0),
    [users]
  );

  const openAdjustModal = (user: AdminUserRecord) => {
    setTargetUser(user);
    setDeltaAmount('0');
    setVipPointsDelta('0');
    setReason('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser) return;
    const amt = Number(deltaAmount) || 0;
    const pts = Number(vipPointsDelta) || 0;
    if (amt === 0 && pts === 0) return;
    setSubmitting(true);
    try {
      const ok = await onAdjustUser(targetUser.uid, {
        deltaAmount: amt,
        vipPointsDelta: pts,
        reason: reason.trim() || 'এডমিন ম্যানুয়াল অ্যাডজাস্টমেন্ট',
      });
      if (ok) setTargetUser(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">মোট নিবন্ধিত ইউজার</div>
          <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">{users.length}</div>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">মোট ইউজার ব্যালেন্স</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-400 tabular-nums">
            ৳ {totalBalance.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">মোট VIP পয়েন্ট</div>
          <div className="mt-1.5 text-2xl font-bold text-amber-400 tabular-nums">
            {totalVipPts.toLocaleString('en-US')}
          </div>
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400" />
            প্লেয়ার অ্যাকাউন্ট ও ওয়ালেট কন্ট্রোল ({filtered.length})
          </h2>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ইউজারনেম, ইমেইল, UID বা VIP..."
              className="w-full sm:w-64 bg-[#0B1120] border border-slate-700 focus:border-amber-500 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <th className="py-2.5 pr-3">ইউজার</th>
                <th className="py-2.5 px-3">VIP টায়ার</th>
                <th className="py-2.5 px-3">ব্যালেন্স</th>
                <th className="py-2.5 px-3">মোট বেট</th>
                <th className="py-2.5 px-3">মোট জয়</th>
                <th className="py-2.5 pl-3 text-right">কন্ট্রোল</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs">
              {filtered.map(u => (
                <tr key={u.uid} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-white">{u.username}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {u.email || u.uid.slice(0, 18)}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                      <Crown className="w-3 h-3" />
                      {u.vipTier} ({Number(u.vipPoints || 0).toLocaleString('en-US')})
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                    ৳ {Number(u.balance || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-slate-300 tabular-nums whitespace-nowrap">
                    ৳ {Number(u.totalBet || 0).toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-3 text-sky-300 tabular-nums whitespace-nowrap">
                    ৳ {Number(u.totalWon || 0).toLocaleString('en-US')}
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openAdjustModal(u)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                      ব্যালেন্স / VIP
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    কোনো প্লেয়ার অ্যাকাউন্ট পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {targetUser && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  ওয়ালেট ও VIP অ্যাডজাস্ট: {targetUser.username}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  বর্তমান ব্যালেন্স: ৳{Number(targetUser.balance || 0).toLocaleString('en-US')} · VIP:{' '}
                  {Number(targetUser.vipPoints || 0)} pts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTargetUser(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  ব্যালেন্স পরিবর্তন (+ বা -) ৳
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={deltaAmount}
                  onChange={e => setDeltaAmount(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  VIP পয়েন্ট পরিবর্তন (+ বা -)
                </label>
                <input
                  type="number"
                  value={vipPointsDelta}
                  onChange={e => setVipPointsDelta(e.target.value)}
                  className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white tabular-nums outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">কারণ / নোট</label>
              <input
                type="text"
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="যেমন: VIP বোনাস ক্রেডিট"
                className="w-full bg-[#0B1120] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setTargetUser(null)}
                className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold"
              >
                {submitting ? 'আপডেট হচ্ছে...' : 'আপডেট করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
