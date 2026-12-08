import React, { useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  Percent,
  KeyRound,
  Flame,
} from 'lucide-react';
import { sound } from '../utils/audio';
import type { ReferralFeatureConfig } from '../types';
import { DEFAULT_REFERRAL_CONFIG } from '../data/featureDefaults';

interface ReferralBoxSectionProps {
  referralCode: string;
  userName?: string;
  referralCount: number;
  commissionEarned: number;
  onOpenReferralModal: () => void;
  onCopied?: (msg: string) => void;
  config?: ReferralFeatureConfig;
}

export const REFER_BOX_IMAGE = DEFAULT_REFERRAL_CONFIG.image;

export const ReferralBoxSection: React.FC<ReferralBoxSectionProps> = ({
  referralCode,
  userName,
  referralCount,
  commissionEarned,
  onOpenReferralModal,
  onCopied,
  config = DEFAULT_REFERRAL_CONFIG,
}) => {
  const [copied, setCopied] = useState(false);

  const targetCount = Math.max(1, config.targetReferrals || 10);
  const progressCount = Math.min(targetCount, Math.max(0, referralCount));
  const boxImage = config.image || REFER_BOX_IMAGE;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playClick();
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      onCopied?.(`রেফার কোড (${referralCode}) কপি হয়েছে! বন্ধুদের শেয়ার করে ${config.maxCommissionPercent}% পর্যন্ত কমিশন পান।`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onCopied?.(`আপনার রেফার কোড: ${referralCode}`);
    }
  };

  return (
    <section
      aria-label="রেফার বোনাস বক্স"
      className="relative my-2 rounded-xl sm:rounded-2xl overflow-hidden border border-amber-300 dark:border-amber-400/65 bg-gradient-to-r from-indigo-50 via-white to-amber-50 dark:from-[#120d04] dark:via-[#0c0e17] dark:to-[#181005] shadow-sm dark:shadow-[0_10px_28px_rgba(245,158,11,0.16)] transition-colors"
    >
      <div className="flex flex-col sm:flex-row items-stretch">
        {/* Left: Mini Highlighted Refer Box Thumbnail */}
        <button
          type="button"
          data-keep-dark="true"
          onClick={() => {
            sound.playClick();
            onOpenReferralModal();
          }}
          className="relative w-full sm:w-36 md:w-40 h-16 sm:h-auto shrink-0 overflow-hidden bg-[#080d1a] group cursor-pointer focus-visible:outline-none text-left border-b sm:border-b-0 sm:border-r border-amber-300 dark:border-amber-500/30"
        >
          <img
            src={boxImage}
            alt="রেফার বোনাস বক্স"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-1 left-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black shadow">
            <Percent className="w-2.5 h-2.5 stroke-[3]" />
            <span>{config.maxCommissionPercent}% কমিশন</span>
          </div>
          <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-emerald-500/95 text-slate-950 text-[9px] font-black">
            {progressCount}/{targetCount}
          </div>
        </button>

        {/* Right: Ultra-Compact 2-Row Bar */}
        <div className="flex-1 px-2.5 sm:px-3 py-2 flex flex-col justify-center gap-1.5 min-w-0">
          {/* Row 1: Title + Progress + Earnings */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Flame className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0" />
              <h2 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                {config.title}{' '}
                <span className="text-amber-700 dark:text-amber-300">{config.highlightText}</span>
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
              <div className="hidden md:flex items-center gap-1.5">
                <span className="text-slate-600 dark:text-gray-300 font-semibold">{progressCount}/{targetCount}</span>
                <div className="w-20 h-1.5 bg-amber-100 dark:bg-slate-900 rounded-full overflow-hidden border border-amber-300 dark:border-slate-700 grid grid-cols-10 gap-[1px] p-[1px]">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-full rounded-[1px] ${
                        idx < Math.round((progressCount / targetCount) * 10) ? 'bg-amber-500 dark:bg-amber-400' : 'bg-amber-200/60 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-400/60 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300 font-mono font-black tabular-nums whitespace-nowrap">
                আয়: ৳{commissionEarned.toLocaleString('en-US', { minimumFractionDigits: 0 })}
              </span>
            </div>
          </div>

          {/* Row 2: Auto-generated User Code + Copy + Open Modal */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5 bg-amber-50/90 dark:bg-slate-950 border border-amber-300 dark:border-amber-400/45 rounded-lg px-2 py-1">
              <div className="min-w-0 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-[10px] text-slate-600 dark:text-gray-400 hidden sm:inline truncate">
                  {userName ? `${userName}:` : 'কোড:'}
                </span>
                <span className="text-[11px] sm:text-xs font-mono font-black tracking-wider text-amber-800 dark:text-amber-300 truncate">
                  {referralCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200/90 hover:bg-amber-300 dark:bg-amber-500/20 dark:hover:bg-amber-500/35 border border-amber-400/70 dark:border-amber-400/50 text-amber-900 dark:text-amber-200 text-[10px] font-black cursor-pointer transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>কপি</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenReferralModal();
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-[11px] shadow active:scale-95 transition-all flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>বক্স খুলুন</span>
              <ArrowRight className="w-3 h-3 hidden sm:inline" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

