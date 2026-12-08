import React from 'react';
import { ShieldCheck, Award, HeartHandshake } from 'lucide-react';
import type { HeaderFooterFeatureConfig } from '../types';
import { DEFAULT_HEADER_FOOTER_CONFIG } from '../data/featureDefaults';

interface FooterProps {
  copyrightText?: string;
  config?: HeaderFooterFeatureConfig;
  onOpenSupport?: () => void;
}

const BADGE_STYLES = [
  'bg-pink-50 dark:bg-pink-950/40 border-pink-300 dark:border-pink-500/30 text-pink-700 dark:text-pink-400',
  'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-500/30 text-orange-700 dark:text-orange-400',
  'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-500/30 text-purple-700 dark:text-purple-400',
  'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-400',
  'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-mono',
];

export const Footer: React.FC<FooterProps> = ({
  copyrightText,
  config = DEFAULT_HEADER_FOOTER_CONFIG,
  onOpenSupport,
}) => {
  if (!config.footerActive) return null;

  const finalCopyright =
    config.footerCopyrightText || copyrightText || '© 2026 Babu22 Betting Portal. সর্বস্বত্ব সংরক্ষিত।';
  const badges =
    config.paymentBadges && config.paymentBadges.length > 0
      ? config.paymentBadges
      : DEFAULT_HEADER_FOOTER_CONFIG.paymentBadges;

  return (
    <footer className="bg-gradient-to-b from-white to-amber-50/70 dark:from-[#07090f] dark:via-[#0b0d14] dark:to-[#06070b] border-t border-amber-200/75 dark:border-amber-500/30 text-slate-600 dark:text-amber-100/75 text-xs py-6 sm:py-8 px-3 sm:px-4 lg:px-8 mt-8 sm:mt-12 pb-20 md:pb-10 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-amber-500/20">
          <div>
            <div className="text-xs font-bold text-slate-800 dark:text-amber-200 uppercase tracking-wider mb-1">
              {config.paymentBadgesTitle || 'সমর্থিত পেমেন্ট মাধ্যমসমূহ'}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {badges.map((badge, idx) => (
                <span
                  key={`${badge}-${idx}`}
                  className={`px-3 py-1 border font-bold text-xs rounded-lg ${
                    BADGE_STYLES[idx % BADGE_STYLES.length]
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-gray-300">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{config.sslLabel || 'SSL সিকিউরড পেমেন্ট'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-gray-300">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{config.rngLabel || 'লাইসেন্সপ্রাপ্ত RNG অডিটেড'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0e1018] p-4 rounded-2xl border border-slate-200 dark:border-amber-500/25 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-600/20 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-400 font-black text-xs flex items-center justify-center shrink-0">
              {config.responsibleAgeBadge || '১৮+'}
            </div>
            <p className="text-[11px] text-slate-700 dark:text-gray-300 leading-relaxed">
              {config.responsibleGamingText ||
                'অনলাইন গেমিং ও বাজি ধরা শুধুমাত্র ১৮ বছর বা তার বেশি বয়সের প্রাপ্তবয়স্ক ব্যক্তিদের জন্য। দায়িত্বশীলভাবে খেলুন।'}
            </p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 shrink-0">
            <HeartHandshake className="w-4 h-4" />
            <span>দায়িত্বশীল গেমিং</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 dark:text-amber-200/55 pt-2 gap-2">
          <div>{finalCopyright}</div>
          <div className="flex items-center gap-4">
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="py-1 hover:text-amber-500 dark:hover:text-amber-300 transition-colors"
            >
              {config.termsLabel || 'শর্তাবলী'}
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="py-1 hover:text-amber-500 dark:hover:text-amber-300 transition-colors"
            >
              {config.privacyLabel || 'গোপনীয়তা নীতি'}
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="#support"
              onClick={(e) => {
                e.preventDefault();
                onOpenSupport?.();
              }}
              className="py-1 hover:text-amber-500 dark:hover:text-amber-300 transition-colors"
            >
              {config.supportFooterLabel || 'কাস্টমার সাপোর্ট'}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
