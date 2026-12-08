import React, { useState } from 'react';
import { X, Copy, Check, Gift, Users, Percent, Trophy, Sparkles, Share2, KeyRound } from 'lucide-react';
import { sound } from '../utils/audio';
import type { ReferralFeatureConfig } from '../types';
import { DEFAULT_REFERRAL_CONFIG } from '../data/featureDefaults';

interface ReferralBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
  referralCode: string;
  userName?: string;
  referralCount: number;
  commissionEarned: number;
  onCopied?: (msg: string) => void;
  config?: ReferralFeatureConfig;
}

export const ReferralBoxModal: React.FC<ReferralBoxModalProps> = ({
  isOpen,
  onClose,
  referralCode,
  userName,
  referralCount,
  commissionEarned,
  onCopied,
  config = DEFAULT_REFERRAL_CONFIG,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const targetCount = Math.max(1, config.targetReferrals || 10);
  const progressCount = Math.min(targetCount, Math.max(0, referralCount));
  const boxImage = config.image || DEFAULT_REFERRAL_CONFIG.image;

  const copyCode = async () => {
    sound.playClick();
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopiedCode(true);
      onCopied?.(`রেফারেল কোড (${referralCode}) কপি হয়েছে!`);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      onCopied?.(`আপনার রেফার কোড: ${referralCode}`);
    }
  };

  const handleNativeShare = async () => {
    sound.playClick();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${config.modalTitle} — ${config.maxCommissionPercent}% পর্যন্ত কমিশন!`,
          text: `Babu22-তে সাইন আপ বা ডিপোজিট করার সময় আমার রেফারেল কোডটি ব্যবহার করুন: ${referralCode}`,
        });
        return;
      } catch {
        // User cancelled or unsupported, fallback to copy code
      }
    }
    copyCode();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] border border-amber-500/40 rounded-3xl max-w-lg w-full overflow-hidden text-white shadow-2xl relative my-auto animate-fade-in max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/65 hover:bg-black text-gray-200 border border-white/15 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Referral Bonus Box Artwork Header */}
        <div data-keep-dark="true" className="relative h-48 sm:h-56 w-full bg-[#070b14]">
          <img
            src={boxImage}
            alt={config.modalTitle}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-black/25" />
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                <Percent className="w-3 h-3 stroke-[3]" />
                <span>{config.maxCommissionPercent}% পর্যন্ত ডিপোজিট কমিশন</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1 drop-shadow">
                {config.modalTitle}
              </h2>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Key Commission Offer Banner */}
          <div data-keep-dark="true" className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-emerald-950/50 border border-amber-500/35 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-400" />
                <span>{config.modalHeadline}</span>
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                {config.modalSubtitle}
              </p>
            </div>
            <div className="text-right shrink-0 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30">
              <div className="text-[10px] text-gray-400">মোট কমিশন</div>
              <div className="font-mono font-black text-sm text-emerald-400">
                ৳{commissionEarned.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* Progress Tracker */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-400" />
                <span>রেফারেল অগ্রগতি: {targetCount} জনের মধ্যে {progressCount} জন পূর্ণ</span>
              </span>
              <span className="font-mono font-black text-amber-400">{progressCount}/{targetCount}</span>
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 grid grid-cols-10 gap-1 p-0.5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-full rounded-sm ${
                    idx < Math.round((progressCount / targetCount) * 10)
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-300'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <div className="text-[11px] text-amber-300/90 font-medium">
              {targetCount}টি রেফার হলে বোনাস বক্স আনলক হয়ে ব্যালেন্সে যুক্ত হবে (৳{config.boxRewardAmount.toLocaleString('en-US')} পর্যন্ত ক্যাশ + ফ্রি স্পিন + ফ্রি বেট)
            </div>
          </div>

          {/* Commission Tier Cards */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {config.tiers.map((tier, idx) => (
              <div
                key={idx}
                data-keep-dark="true"
                className={
                  idx === 2
                    ? 'p-2.5 rounded-xl bg-gradient-to-b from-amber-500/20 to-slate-900 border border-amber-400/60'
                    : idx === 1
                    ? 'p-2.5 rounded-xl bg-slate-900 border border-amber-500/30'
                    : 'p-2.5 rounded-xl bg-slate-900 border border-slate-800'
                }
              >
                <div className={`text-[10px] ${idx === 2 ? 'text-amber-300 font-bold' : 'text-gray-400'}`}>
                  {tier.rangeLabel}
                </div>
                <div
                  className={`text-base font-black mt-0.5 ${
                    idx === 2 ? 'text-emerald-400' : idx === 1 ? 'text-amber-400' : 'text-sky-400'
                  }`}
                >
                  {tier.percent}%
                </div>
                <div className={`text-[10px] ${idx === 2 ? 'text-amber-200 font-semibold' : 'text-gray-400'}`}>
                  {tier.subLabel}
                </div>
              </div>
            ))}
          </div>

          {/* Rewards Inside Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
            <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <Trophy className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <div className="font-bold text-white">৳{config.boxRewardAmount.toLocaleString('en-US')} পর্যন্ত</div>
              <div className="text-[10px] text-gray-400">ক্যাশ রিওয়ার্ড</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <Sparkles className="w-4 h-4 text-fuchsia-400 mx-auto mb-1" />
              <div className="font-bold text-white">ফ্রি স্পিন</div>
              <div className="text-[10px] text-gray-400">লাকি হুইল</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <Gift className="w-4 h-4 text-sky-400 mx-auto mb-1" />
              <div className="font-bold text-white">ফ্রি বেট</div>
              <div className="text-[10px] text-gray-400">গেম ভাউচার</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <Percent className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <div className="font-bold text-white">ট্রেজার বোনাস</div>
              <div className="text-[10px] text-gray-400">প্রিমিয়াম সুবিধা</div>
            </div>
          </div>

          {/* User Name-Based Auto-Generated Referral Code (NO link) */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2 bg-slate-950 border border-amber-500/40 rounded-xl px-3.5 py-2.5">
              <div className="min-w-0 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-gray-400 truncate">
                    {userName ? `${userName}-এর নামে অটো-জেনারেটেড রেফার কোড` : 'আপনার অটো-জেনারেটেড রেফার কোড'}
                  </div>
                  <div className="font-mono font-black text-base tracking-wider text-amber-300 truncate">
                    {referralCode}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={copyCode}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'কপি হয়েছে' : 'কোড কপি'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>রেফার কোড শেয়ার করুন ও {config.maxCommissionPercent}% কমিশন জিতুন</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

