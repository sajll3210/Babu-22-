import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sound } from '../utils/audio';

interface PWAInstallButtonProps {
  compact?: boolean;
  onShowGuideToast?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onShowGuideToast,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide install trigger when running inside installed standalone PWA
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          sound.playClick();
          const accepted = await install();
          if (accepted) {
            onShowGuideToast?.('Babu22 অ্যাপ সফলভাবে আপনার ডিভাইসে ইনস্টল হয়েছে!');
          }
        }}
        title="অ্যাপ ইনস্টল করুন (Install PWA)"
        className={
          compact
            ? 'inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-700 dark:text-amber-300 text-[10px] sm:text-[11px] font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-400/60 text-amber-800 dark:text-amber-200 text-xs font-extrabold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>অ্যাপ ইনস্টল</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          setShowGuideModal(true);
        }}
        title="হোম স্ক্রিনে অ্যাপ ইনস্টল গাইড"
        className={
          compact
            ? 'hidden lg:inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-white transition-colors text-slate-600 dark:text-gray-300 cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 border border-slate-300 dark:border-amber-500/30 text-slate-800 dark:text-amber-200 text-xs font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Smartphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="text-[11px]">{isIOS ? 'iPhone ইনস্টল' : 'অ্যাপ ইনস্টল'}</span>
      </button>

      {showGuideModal && (
        <div
          onClick={() => setShowGuideModal(false)}
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0f172a] border border-amber-300/60 dark:border-amber-500/40 p-5 text-slate-900 dark:text-white shadow-2xl relative my-auto"
          >
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-gray-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3 pr-8">
              <img
                src="/pwa-192x192.png"
                alt="Babu22 App Icon"
                className="w-11 h-11 rounded-2xl border border-amber-400/60 shadow-md object-cover shrink-0"
              />
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-amber-200">
                  Babu22 মোবাইল অ্যাপ ইনস্টল
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-gray-400">
                  ব্রাউজার ছাড়াই ফাস্ট ফুলস্ক্রিন অভিজ্ঞতা
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs text-slate-700 dark:text-gray-300 bg-amber-50/70 dark:bg-slate-900/80 border border-amber-200 dark:border-slate-800 rounded-2xl p-3.5">
                <div className="flex items-center gap-2">
                  <Share className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>১. Safari ব্রাউজারের নিচের <strong>Share</strong> বাটনে ট্যাপ করুন।</span>
                </div>
                <div className="flex items-center gap-2">
                  <PlusSquare className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>২. স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-slate-700 dark:text-gray-300 bg-amber-50/70 dark:bg-slate-900/80 border border-amber-200 dark:border-slate-800 rounded-2xl p-3.5">
                <p>১. ব্রাউজারের ডানদিকের মেনু (<strong>⋮</strong>) খুলুন।</p>
                <p>২. <strong>Install App</strong> অথবা <strong>Add to Home Screen</strong> সিলেক্ট করুন।</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}
    </>
  );
};
