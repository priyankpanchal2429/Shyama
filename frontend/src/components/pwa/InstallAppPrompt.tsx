'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { RiCloseLine, RiDownloadCloud2Line, RiShareForwardLine } from '@remixicon/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function InstallPromptInner() {
  const searchParams = useSearchParams();
  const openedFromQr = searchParams.get('install') === '1';

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    if (openedFromQr) {
      setVisible(true);
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      if (openedFromQr) setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, [openedFromQr]);

  if (!visible) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <aside
      role="region"
      aria-label="Install Shyama App"
      className="fixed inset-x-3 z-50 mx-auto max-w-md rounded-3xl border border-brand-gold/45 bg-brand-forest p-4 text-brand-forest-ink shadow-xl md:bottom-5"
      style={{ bottom: 'calc(5.25rem + var(--shyama-safe-bottom))' }}
    >
      <div className="flex items-start gap-3">
        <div className="size-12 shrink-0 overflow-hidden rounded-2xl border border-brand-gold/40">
          <Image
            src="/brand/customer/icon-192.png"
            alt="Shyama App Icon"
            width={48}
            height={48}
            className="size-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-serif text-lg font-semibold leading-tight text-white">
                Install Shyama
              </p>
              <p className="text-[11px] text-[#DFC78F]">by Krishna Panchal</p>
            </div>
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Dismiss install prompt"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <RiCloseLine className="size-4" aria-hidden="true" />
            </button>
          </div>

          {deferredPrompt ? (
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="mt-2 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F5EF] px-4 text-xs font-semibold text-[#143125] transition-all active:brightness-95"
            >
              <RiDownloadCloud2Line className="size-4" aria-hidden="true" />
              <span>Add to Home Screen</span>
            </button>
          ) : isIos ? (
            <p className="pt-1 text-xs text-white/85">
              Tap{' '}
              <span className="inline-flex items-center gap-1 font-semibold text-[#DFC78F]">
                <RiShareForwardLine className="size-3.5" aria-hidden="true" /> Share
              </span>{' '}
              in Safari, then choose <span className="font-semibold text-white">Add to Home Screen</span>.
            </p>
          ) : (
            <p className="pt-1 text-xs text-white/85">
              Open your browser menu (<span className="font-semibold text-white">⋮</span>) and tap{' '}
              <span className="font-semibold text-white">Install app</span> to save to Home Screen.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

export function InstallAppPrompt() {
  return (
    <Suspense fallback={null}>
      <InstallPromptInner />
    </Suspense>
  );
}
