import React from 'react';
import { X, Bell } from 'lucide-react';
import { sound } from '../utils/audio';
import type { ExtrasFeatureConfig, NotificationFeedItemConfig } from '../types';
import { DEFAULT_EXTRAS_CONFIG } from '../data/featureDefaults';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeposit?: () => void;
  onLaunchFortuneTiger?: () => void;
  onLaunchFortuneGems?: () => void;
  onLaunchPlinko?: () => void;
  onOpenDailySpin?: () => void;
  config?: ExtrasFeatureConfig;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  onOpenDeposit,
  onLaunchFortuneTiger,
  onLaunchFortuneGems,
  onLaunchPlinko,
  onOpenDailySpin,
  config = DEFAULT_EXTRAS_CONFIG,
}) => {
  if (!isOpen) return null;

  const activeNotifications = (config.notifications || DEFAULT_EXTRAS_CONFIG.notifications).filter(
    n => n.isActive !== false
  );

  const handleNotificationAction = (item: NotificationFeedItemConfig) => {
    onClose();
    if (item.actionType === 'deposit') {
      onOpenDeposit?.();
    } else if (item.actionType === 'fortune_tiger') {
      onLaunchFortuneTiger?.();
    } else if (item.actionType === 'fortune_gems_3') {
      onLaunchFortuneGems?.();
    } else if (item.actionType === 'plinko') {
      onLaunchPlinko?.();
    } else if (item.actionType === 'spin') {
      onOpenDailySpin?.();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0b101b] border border-amber-500/30 rounded-3xl max-w-md w-full text-white shadow-2xl relative my-auto animate-fade-in p-5 max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">বিজ্ঞপ্তি ও নোটিফিকেশন</h3>
              <p className="text-[10px] text-gray-400">সর্বশেষ অফার ও প্ল্যাটফর্ম আপডেট</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 text-gray-400 hover:text-white rounded-full bg-slate-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto space-y-2.5 py-3 pr-1">
          {activeNotifications.map((n) => (
            <div
              key={n.id}
              className="p-3 rounded-2xl bg-slate-900/80 border border-gray-800 hover:border-amber-500/30 transition-all space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded">
                  {n.badge}
                </span>
                <span className="text-[10px] text-gray-500">{n.time}</span>
              </div>
              <h4 className="text-xs font-bold text-white">{n.title}</h4>
              <p className="text-[11px] text-gray-300 leading-relaxed">{n.content}</p>
              {n.actionText && n.actionType && n.actionType !== 'none' && (
                <div className="pt-1">
                  <button
                    onClick={() => handleNotificationAction(n)}
                    className="text-[11px] font-bold text-slate-950 bg-gradient-to-r from-amber-500 to-yellow-400 px-3 py-1 rounded-lg shadow-sm hover:from-amber-400 hover:to-yellow-300 transition-all active:scale-95"
                  >
                    {n.actionText} →
                  </button>
                </div>
              )}
            </div>
          ))}
          {activeNotifications.length === 0 && (
            <div className="py-10 text-center text-xs text-gray-400">
              এই মুহূর্তে কোনো নতুন বিজ্ঞপ্তি নেই।
            </div>
          )}
        </div>

        {/* Close Button at bottom */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 text-xs font-bold rounded-xl transition-colors border border-slate-700"
        >
          বন্ধ করুন
        </button>
      </div>
    </div>
  );
};
