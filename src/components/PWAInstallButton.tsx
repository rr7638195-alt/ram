import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card' | 'sidebar';
}

export function PWAInstallButton({
  variant = 'header',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#5be3c8]/25 bg-[#5be3c8]/10 px-4 py-3 text-[13px] font-medium text-[#5be3c8]">
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>Pulse Guard is installed on this device.</span>
        </div>
      );
    }
    return null;
  }

  const guideModal = showGuide && (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a10]/80 sm:items-center sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
    >
      <div className="pg-sheet-up relative w-full max-w-sm rounded-t-3xl border border-[#82b4c8]/20 bg-[#10202e] px-5 pb-7 pt-3 shadow-2xl sm:rounded-2xl sm:p-6 pb-safe">
        <div
          className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#82b4c8]/30 sm:hidden"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => setShowGuide(false)}
          aria-label="Close install instructions"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-[#7f9aa6] hover:bg-white/5 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5be3c8]/15 text-[#5be3c8]">
            {isIOS ? (
              <Share className="h-5 w-5" />
            ) : (
              <Download className="h-5 w-5" />
            )}
          </span>
          <h3
            id="pwa-install-guide-title"
            className="text-[17px] font-semibold text-[#eef6f8]"
          >
            Install Pulse Guard
          </h3>
        </div>

        {isIOS ? (
          <ol className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[#b9ced6] list-decimal list-inside">
            <li>
              Tap the <strong className="text-[#eef6f8]">Share</strong> button in
              Safari&rsquo;s toolbar.
            </li>
            <li>
              Scroll down and select{' '}
              <strong className="text-[#eef6f8]">Add to Home Screen</strong>.
            </li>
            <li>
              Tap <strong className="text-[#eef6f8]">Add</strong> to launch
              Pulse Guard full screen.
            </li>
          </ol>
        ) : (
          <ol className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[#b9ced6] list-decimal list-inside">
            <li>
              Open your browser menu (three dots in Chrome/Edge on Android or
              address bar icon on desktop).
            </li>
            <li>
              Tap <strong className="text-[#eef6f8]">Install app</strong> or{' '}
              <strong className="text-[#eef6f8]">Add to Home screen</strong>.
            </li>
            <li>
              Pulse Guard will work offline with saved readings and instant
              launch.
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="mt-5 min-h-[44px] w-full rounded-xl bg-[#5be3c8] px-4 py-2.5 text-[13.5px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );

  // Settings card variant always gives a clear install action or instructions
  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={isInstallable ? install : () => setShowGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#5be3c8] px-4 py-2.5 text-[13px] font-semibold text-[#07211d] hover:bg-[#70ead2] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          <span>{isInstallable ? 'Install App' : 'How to install'}</span>
        </button>
        {guideModal}
      </>
    );
  }

  // Sidebar / mobile drawer variant
  if (variant === 'sidebar') {
    if (!isInstallable && !isIOS) return null;
    return (
      <>
        <button
          type="button"
          onClick={isInstallable ? install : () => setShowGuide(true)}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#5be3c8]/30 bg-[#5be3c8]/12 px-3 py-2 text-[13px] font-semibold text-[#5be3c8] hover:bg-[#5be3c8]/18 transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {isInstallable ? 'Install App' : 'Install on iOS'}
          </span>
        </button>
        {guideModal}
      </>
    );
  }

  // Header compact variant (only shown when native prompt fires or iOS Safari)
  if (!isInstallable && !isIOS) return null;

  return (
    <>
      <button
        type="button"
        onClick={isInstallable ? install : () => setShowGuide(true)}
        aria-label="Install Pulse Guard app"
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#5be3c8] px-3 text-[11px] font-semibold text-[#07211d] shadow-[0_0_16px_rgba(91,227,200,0.22)] hover:bg-[#70ead2] active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">
          {isInstallable ? 'Install App' : 'Install'}
        </span>
      </button>
      {guideModal}
    </>
  );
}
