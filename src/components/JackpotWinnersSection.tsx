import React, { useEffect, useState } from 'react';
import { Trophy, ZoomIn, X } from 'lucide-react';
import { sound } from '../utils/audio';
import type { JackpotFeatureConfig } from '../types';
import { DEFAULT_JACKPOT_CONFIG, DEFAULT_JACKPOT_WINNERS_POSTER } from '../data/featureDefaults';

export const JACKPOT_WINNERS_POSTER = DEFAULT_JACKPOT_WINNERS_POSTER;

interface JackpotWinnersSectionProps {
  config?: JackpotFeatureConfig;
}

export const JackpotWinnersSection: React.FC<JackpotWinnersSectionProps> = ({
  config = DEFAULT_JACKPOT_CONFIG,
}) => {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const posterImage = config.winnersPosterImage || DEFAULT_JACKPOT_WINNERS_POSTER;

  useEffect(() => {
    setImageError(false);
  }, [posterImage]);

  useEffect(() => {
    if (!isZoomOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsZoomOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen]);

  return (
    <section
      aria-label="জ্যাকপট উইনার্স তালিকা"
      className="my-4"
    >
      <div className="w-full rounded-2xl border border-amber-300 dark:border-amber-400/50 bg-gradient-to-b from-amber-50/70 via-white to-rose-50/40 dark:from-[#140e04] dark:via-[#0b0d14] dark:to-[#130d05] p-3 sm:p-4 shadow-sm dark:shadow-[0_12px_32px_rgba(245,158,11,0.12)] transition-colors">
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {config.winnersTitle || 'জ্যাকপট উইনার্স তালিকা · Top 50'}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300/90 tabular-nums shrink-0">
            <span>{config.winnersTotalPrizeLabel || '৮,০০,০০০+ টাকা জয়'}</span>
            <span aria-hidden="true" className="text-amber-500/50">·</span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsZoomOpen(true);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-amber-400/50 dark:border-amber-400/35 bg-amber-100/80 hover:bg-amber-200/80 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>বড় করে দেখুন</span>
            </button>
          </div>
        </div>

        {/* Full-Width Evenly Aligned Poster Frame */}
        <button
          type="button"
          data-keep-dark="true"
          onClick={() => {
            sound.playClick();
            setIsZoomOpen(true);
          }}
          aria-label="জ্যাকপট উইনার্স Top 50 তালিকা বড় করে দেখুন"
          className="group relative block w-full overflow-hidden rounded-xl border border-amber-400/40 dark:border-amber-400/30 bg-[#120408] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
        >
          {!imageError ? (
            <img
              src={posterImage}
              alt={config.winnersTitle || 'Babu22 Casino Jackpot Winners Top 50'}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-auto block object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
          ) : (
            <div className="w-full py-12 px-4 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2a0a12] via-[#170910] to-slate-950 text-center">
              <Trophy className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-bold text-white">
                {config.winnersTitle || 'Babu22 জ্যাকপট উইনার্স · Top 50'}
              </p>
              <p className="text-xs text-amber-300/80 tabular-nums">
                {config.winnersMaxWinLabel || 'সর্বোচ্চ জয়: ৳ ১৫,২৫,০০০'}
              </p>
            </div>
          )}
        </button>

        {/* Clean Unboxed Footer Metadata */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-gray-300 tabular-nums">
          <span>{config.winnersFooterNote || 'Top 01 – Top 50 ভেরিফায়েড জ্যাকপট বিজয়ী'}</span>
          <span className="text-amber-700 dark:text-amber-300 font-semibold">
            {config.winnersMaxWinLabel || 'সর্বোচ্চ জয়: ৳ ১৫,২৫,০০০'}
          </span>
        </div>
      </div>

      {/* Lightbox Modal for Full-Resolution Inspection */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="জ্যাকপট উইনার্স তালিকা বড় ভিউ"
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl my-auto rounded-2xl border border-amber-500/40 bg-[#120408] p-2 sm:p-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-2 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-sm font-bold text-white truncate">
                  {config.winnersTitle || 'Babu22 জ্যাকপট উইনার্স তালিকা · Top 50'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="বন্ধ করুন"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-slate-800/90 hover:bg-slate-700 text-gray-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!imageError ? (
              <img
                src={posterImage}
                alt={config.winnersTitle || 'Babu22 Casino Jackpot Winners Top 50 পূর্ণ তালিকা'}
                referrerPolicy="no-referrer"
                className="w-full max-h-[80vh] object-contain rounded-xl bg-black/40"
              />
            ) : (
              <div className="py-16 px-6 text-center text-amber-200 text-sm">
                জ্যাকপট তালিকা ছবি লোড করা যায়নি।
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
