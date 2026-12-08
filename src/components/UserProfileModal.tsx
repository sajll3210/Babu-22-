import React, { useState } from 'react';
import {
  X,
  Crown,
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Award,
  AlertCircle,
  LogOut,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Search,
  Coins,
} from 'lucide-react';
import { UserWallet, Transaction, PostgresDepositRecord, VipFeatureConfig } from '../types';
import { sound } from '../utils/audio';
import { VIP_TIERS_CONFIG } from '../utils/vip';
import { VipTiersModal } from './VipTiersModal';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: UserWallet;
  transactions: Transaction[];
  myDeposits?: PostgresDepositRecord[];
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onAddVipPoints?: (points: number) => void;
  onLogout?: () => void;
  vipConfig?: VipFeatureConfig;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  wallet,
  transactions,
  myDeposits = [],
  onOpenDeposit,
  onOpenWithdraw,
  onAddVipPoints,
  onLogout,
  vipConfig,
}) => {
  const [isVipTiersModalOpen, setIsVipTiersModalOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<'deposits' | 'transactions'>('deposits');
  const [depositFilter, setDepositFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [historySearch, setHistorySearch] = useState<string>('');

  if (!isOpen) return null;

  const pendingDeposits = myDeposits.filter((d) => d.status === 'pending');
  const approvedDeposits = myDeposits.filter((d) => d.status === 'approved');
  const rejectedDeposits = myDeposits.filter((d) => d.status === 'rejected');
  const normalizedSearch = historySearch.trim().toLowerCase();
  const filteredDeposits = (
    depositFilter === 'all' ? myDeposits : myDeposits.filter((d) => d.status === depositFilter)
  ).filter((d) => {
    if (!normalizedSearch) return true;
    return (
      d.trxId.toLowerCase().includes(normalizedSearch) ||
      d.requestCode.toLowerCase().includes(normalizedSearch) ||
      d.method.toLowerCase().includes(normalizedSearch) ||
      String(d.amount).includes(normalizedSearch)
    );
  });
  const filteredTransactions = transactions.filter((tx) => {
    if (!normalizedSearch) return true;
    return (
      (tx.note || '').toLowerCase().includes(normalizedSearch) ||
      (tx.trxId || '').toLowerCase().includes(normalizedSearch) ||
      tx.type.toLowerCase().includes(normalizedSearch) ||
      String(tx.amount).includes(normalizedSearch)
    );
  });

  const currentTierInfo = VIP_TIERS_CONFIG[wallet.vipTier] || VIP_TIERS_CONFIG['ব্রোঞ্জ'];
  const nextTarget = currentTierInfo.nextTierPoints || currentTierInfo.minPoints;
  const prevMin = currentTierInfo.minPoints;
  const progressPercent = currentTierInfo.nextTierPoints
    ? Math.min(
        100,
        Math.max(0, Math.round(((wallet.vipPoints - prevMin) / (nextTarget - prevMin)) * 100))
      )
    : 100;

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] border border-gray-800 rounded-3xl max-w-lg w-full p-4 sm:p-6 text-white shadow-2xl relative my-auto animate-fade-in max-h-[92vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-full bg-gray-800/80 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Card Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-lg">
            {wallet.username[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold">{wallet.username}</h2>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setIsVipTiersModalOpen(true);
                }}
                className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${currentTierInfo.badgeBg} ${currentTierInfo.badgeText} hover:brightness-125 cursor-pointer active:scale-95 transition-all`}
                title="সকল ভিআইপি টিয়ার ও সুবিধা দেখুন"
              >
                <Crown className="w-3 h-3 text-amber-400" />
                {wallet.vipTier} VIP
              </button>
            </div>
            <div className="text-xs text-gray-400 font-mono mt-0.5">অ্যাকাউন্ট আইডি: BABU22-88219</div>
          </div>
        </div>

        {/* VIP Tier Progress & Benefits Card */}
        <div data-keep-dark="true" className="my-3 p-3.5 bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-950 rounded-2xl border border-amber-500/30 shadow-inner">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold text-amber-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              ভিআইপি রিওয়ার্ড প্রগ্রেস
            </span>
            <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/30">
              {wallet.vipPoints} পয়েন্ট
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden my-2 border border-slate-700/80">
            <div
              className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 h-full rounded-full transition-all duration-500 shadow-sm shadow-amber-500/50"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-300">
            <span>
              বর্তমান ধাপ: <strong className="text-amber-400 font-bold">{wallet.vipTier}</strong>
            </span>
            {currentTierInfo.nextTierPoints ? (
              <span>
                পরবর্তী টার্গেট:{' '}
                <strong className="text-amber-400 font-bold">{nextTarget} পয়েন্ট</strong>{' '}
                <span className="text-[10px] text-gray-400">
                  (বাকি {Math.max(0, nextTarget - wallet.vipPoints)})
                </span>
              </span>
            ) : (
              <span className="text-purple-400 font-bold">সর্বোচ্চ ধাপ অর্জিত!</span>
            )}
          </div>

          <div className="mt-2.5 pt-2 border-t border-gray-800/80 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-emerald-400 font-medium">
                সুবিধা: {currentTierInfo.cashback} ({currentTierInfo.benefits})
              </span>
            </div>

            {/* Quick point addition & test buttons */}
            {onAddVipPoints && (
              <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                <span className="text-[10px] text-gray-400 font-medium">পয়েন্ট যোগ করুন:</span>
                <button
                  onClick={() => {
                    onAddVipPoints(20);
                    sound.playClick();
                  }}
                  className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-[10px] font-bold active:scale-95 transition-all"
                >
                  +২০
                </button>
                <button
                  onClick={() => {
                    onAddVipPoints(100);
                    sound.playClick();
                  }}
                  className="px-2 py-1 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/40 rounded-lg text-[10px] font-bold active:scale-95 transition-all"
                >
                  +১০০
                </button>
                <button
                  onClick={() => {
                    const targetPoints = currentTierInfo.nextTierPoints
                      ? currentTierInfo.nextTierPoints - wallet.vipPoints
                      : 500;
                    onAddVipPoints(Math.max(25, targetPoints));
                    sound.playClick();
                  }}
                  className="px-2.5 py-1 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black rounded-lg text-[10px] shadow-sm active:scale-95 transition-all"
                >
                  পরবর্তী ধাপে উন্নীত হোন
                </button>
              </div>
            )}

            {/* Explore Full VIP Tiers & Requirements Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsVipTiersModalOpen(true);
              }}
              className="mt-1 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-yellow-500/20 to-amber-500/15 hover:from-amber-500/25 hover:to-yellow-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-between transition-all group active:scale-[0.99] shadow-sm cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Crown className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="font-extrabold text-[11px] sm:text-xs">সকল ভিআইপি টিয়ার ও এক্সক্লুসিভ সুবিধা দেখুন</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-amber-400 font-semibold font-mono">
                <span>অন্বেষণ করুন</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>

        {/* Wallet Balance Cards */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="p-2.5 sm:p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-[10px] sm:text-[11px] text-gray-400 flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">ব্যালেন্স</span>
            </div>
            <div className="text-sm sm:text-base font-black text-amber-400 font-mono mt-1 tabular-nums truncate">
              {wallet.balance > 0 ? (
                `৳${wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
              ) : (
                <span className="text-gray-400 text-xs sm:text-sm font-semibold">৳০.০০</span>
              )}
            </div>
            <div className="text-[9px] text-gray-500 mt-0.5 truncate">প্রকৃত ওয়ালেট</div>
          </div>
          <div className="p-2.5 sm:p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-[10px] sm:text-[11px] text-gray-400 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">মোট বাজি</span>
            </div>
            <div className="text-sm sm:text-base font-black text-sky-400 font-mono mt-1 tabular-nums truncate">
              ৳{wallet.totalBet.toLocaleString('en-US', { minimumFractionDigits: 0 })}
            </div>
            <div className="text-[9px] text-sky-400/75 mt-0.5 truncate">সর্বমোট টার্নওভার</div>
          </div>
          <div className="p-2.5 sm:p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-[10px] sm:text-[11px] text-gray-400 flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">মোট উইন</span>
            </div>
            <div className="text-sm sm:text-base font-black text-emerald-400 font-mono mt-1 tabular-nums truncate">
              ৳{wallet.totalWon.toLocaleString('en-US', { minimumFractionDigits: 0 })}
            </div>
            <div className="text-[9px] text-emerald-400/80 mt-0.5 truncate">গেম উইনিং</div>
          </div>
        </div>

        {/* Zero Balance Notice: Real Deposit Funds Account */}
        {wallet.balance === 0 && (
          <div className="mb-3 px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-amber-300">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>গেমে অংশ নিতে ও ক্যাশ জিততে এখনই ডিপোজিট করুন</span>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="text-[11px] font-bold text-amber-400 hover:text-amber-300 underline shrink-0"
            >
              ডিপোজিট
            </button>
          </div>
        )}

        {/* Action Buttons: Real Deposit & Withdraw Only */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <button
            onClick={() => {
              onClose();
              onOpenDeposit();
            }}
            className="min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer"
          >
            <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
            <span>টাকা ডিপোজিট</span>
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenWithdraw();
            }}
            className="min-h-[44px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all border border-slate-700 active:scale-95 cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            <span>টাকা উত্তোলন</span>
          </button>
        </div>

        {/* Deposit Summary & Activity Tabs */}
        <div className="flex-1 flex flex-col min-h-0 border-t border-gray-800 pt-3">
          {/* Pending / Approved / Rejected Summary Badges */}
          <div className="grid grid-cols-3 gap-1.5 mb-2.5 text-[10px]">
            <button
              type="button"
              onClick={() => {
                setHistoryTab('deposits');
                setDepositFilter('pending');
              }}
              className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold flex items-center justify-between cursor-pointer hover:bg-amber-500/15"
            >
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> Pending
              </span>
              <span className="font-mono font-black">{pendingDeposits.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHistoryTab('deposits');
                setDepositFilter('approved');
              }}
              className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold flex items-center justify-between cursor-pointer hover:bg-emerald-500/15"
            >
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Approved
              </span>
              <span className="font-mono font-black">{approvedDeposits.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHistoryTab('deposits');
                setDepositFilter('rejected');
              }}
              className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-bold flex items-center justify-between cursor-pointer hover:bg-rose-500/15"
            >
              <span className="flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Rejected
              </span>
              <span className="font-mono font-black">{rejectedDeposits.length}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => setHistoryTab('deposits')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  historyTab === 'deposits'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                ডিপোজিট ({myDeposits.length})
              </button>
              <button
                type="button"
                onClick={() => setHistoryTab('transactions')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  historyTab === 'transactions'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                সকল লেনদেন ({transactions.length})
              </button>
            </div>

            {historyTab === 'deposits' && (
              <div className="flex items-center gap-1 text-[10px]">
                {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setDepositFilter(f)}
                    className={`px-1.5 py-0.5 rounded capitalize cursor-pointer ${
                      depositFilter === f
                        ? 'bg-slate-700 text-amber-300 font-bold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="TrxID, Request ID বা পরিমাণ খুঁজুন..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-8 pr-7 py-1.5 text-[11px] text-white outline-none"
            />
            {historySearch && (
              <button
                type="button"
                onClick={() => setHistorySearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Clear history search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 no-scrollbar max-h-44">
            {historyTab === 'deposits' ? (
              filteredDeposits.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-500">
                  এই ফিল্টারে কোনো ডিপোজিট রিকোয়েস্ট নেই
                </div>
              ) : (
                filteredDeposits.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between p-2.5 bg-slate-900/70 rounded-xl border border-slate-800 text-xs gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-white">
                          ৳{Number(dep.amount).toLocaleString('en-US')}
                        </span>
                        <span className="text-[10px] uppercase text-sky-300 font-bold">
                          {dep.method}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {dep.requestCode}
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span className="font-mono text-amber-300">TrxID: {dep.trxId}</span>
                        <span>•</span>
                        <span>
                          {new Date(dep.createdAt).toLocaleString('en-GB', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      {dep.status === 'rejected' && dep.rejectionReason && (
                        <div className="text-[10px] text-rose-300 mt-0.5 truncate">
                          কারণ: {dep.rejectionReason}
                        </div>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                        dep.status === 'pending'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          : dep.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {dep.status === 'pending' && <Clock className="w-2.5 h-2.5" />}
                      {dep.status === 'approved' && <CheckCircle2 className="w-2.5 h-2.5" />}
                      {dep.status === 'rejected' && <XCircle className="w-2.5 h-2.5" />}
                      {dep.status}
                    </span>
                  </div>
                ))
              )
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-500">কোনো লেনদেনের ইতিহাস পাওয়া যায়নি</div>
            ) : (
              filteredTransactions.map(tx => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        tx.type === 'deposit' || tx.type === 'win'
                          ? 'bg-emerald-950 text-emerald-400'
                          : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      {tx.type === 'deposit' || tx.type === 'win' ? (
                        <ArrowDownRight className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-200">
                        {tx.note || (tx.type === 'deposit' ? 'ডিপোজিট' : tx.type === 'win' ? 'গেম জয়' : 'উত্তোলন')}
                      </div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1.5 flex-wrap">
                        <span>{tx.timestamp}</span>
                        {tx.trxId && (
                          <span className="font-mono text-[9px] text-amber-300 bg-amber-950/70 border border-amber-500/40 px-1.5 py-0.2 rounded font-bold">
                            TrxID: {tx.trxId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`font-mono font-bold tabular-nums ${
                        tx.type === 'deposit' || tx.type === 'win'
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {tx.type === 'deposit' || tx.type === 'win' ? '+' : '-'} ৳{tx.amount.toLocaleString('en-US')}
                    </div>
                    <span
                      className={`text-[10px] font-medium ${
                        tx.status === 'সফল'
                          ? 'text-emerald-400'
                          : tx.status === 'বাতিল'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Optional Logout Button */}
        {onLogout && (
          <div className="pt-3 border-t border-gray-800 mt-2">
            <button
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="w-full py-2 bg-red-950/40 hover:bg-red-900/50 text-red-400 hover:text-red-300 border border-red-500/30 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>অ্যাকাউন্ট থেকে লগআউট করুন</span>
            </button>
          </div>
        )}
      </div>

      {/* Full VIP Tiers & Exclusive Benefits Modal */}
      <VipTiersModal
        isOpen={isVipTiersModalOpen}
        onClose={() => setIsVipTiersModalOpen(false)}
        wallet={wallet}
        vipConfig={vipConfig}
        onOpenDeposit={() => {
          setIsVipTiersModalOpen(false);
          onClose();
          onOpenDeposit();
        }}
      />
    </div>
  );
};
