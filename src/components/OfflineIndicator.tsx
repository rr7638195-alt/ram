import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3.5 right-3.5 z-40 flex items-center justify-center gap-2 rounded-2xl border border-[#f0b45b]/35 bg-[#1a1812]/95 px-3.5 py-2.5 text-[12px] font-medium text-[#f5c77c] shadow-xl backdrop-blur-md sm:left-4 sm:right-auto lg:bottom-5 lg:left-[260px]"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#f0b45b]" />
      <span>Offline Mode — Cached app &amp; local data active.</span>
    </div>
  );
}
