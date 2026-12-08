import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-3 z-[75] flex items-center gap-2 rounded-xl bg-amber-500 text-slate-950 px-3.5 py-2 text-xs font-extrabold shadow-xl border border-yellow-200/80"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>অফলাইন মোড — ক্যাশড ডেটা প্রদর্শিত হচ্ছে</span>
    </div>
  );
};
