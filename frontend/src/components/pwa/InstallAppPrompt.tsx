'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  RiAddBoxLine,
  RiDownloadCloud2Line,
  RiShareForwardLine,
  RiSmartphoneLine,
} from '@remixicon/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function InstallPromptInner() {
  const searchParams = useSearchParams();
  const openedFromQr = searchParams.get('install') === '1';

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [platform, setPlatform] = useState<'android' | 'ios' | 'other'>('other');
  const [inAppBrowser, setInAppBrowser] = useState(false);
  const [androidManualHint, setAndroidManualHint] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const ua = window.navigator.userAgent;
    const lowerUa = ua.toLowerCase();
    const isIosDevice =
      /iphone|ipad|ipod/.test(lowerUa) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroidDevice = /android/.test(lowerUa);
    const isInApp = /instagram|fban|fbav|whatsapp|snapchat|line\//i.test(ua);

    setPlatform(isIosDevice ? 'ios' : isAndroidDevice ? 'android' : 'other');
    setInAppBrowser(isInApp);

    if (openedFromQr) {
      setVisible(true);
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      if (openedFromQr) {
        setVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, [openedFromQr]);

  // Lock background scroll while full-screen QR install screen is visible
  useEffect(() => {
    if (!visible || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) {
      setAndroidManualHint(true);
      return;
    }
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === 'accepted') {
      setVisible(false);
    } else {
      setAndroidManualHint(true);
    }
  };

  // iOS Safari Full-Screen Home Screen Install Guide (no browser bypass)
  if (platform === 'ios') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Shyama to iPhone Home Screen"
        className="fixed inset-0 z-100 flex flex-col justify-between overflow-y-auto bg-brand-cream px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-brand-cream-ink"
      >
        <div className="mx-auto flex w-full max-w-md items-center justify-between pt-2">
          <div className="leading-none">
            <p className="font-serif text-[28px] font-semibold tracking-tight text-brand-cream-ink">
              Shyama
            </p>
            <p className="mt-1 text-caption-2-medium text-brand-gold-ink">
              by Krishna Panchal
            </p>
          </div>
          <div className="size-14 overflow-hidden rounded-2xl shadow-md ring-1 ring-black/10">
            <Image
              src="/brand/customer/icon-192.png"
              alt="Shyama App Icon"
              width={56}
              height={56}
              className="size-full object-cover"
            />
          </div>
        </div>

        <div className="mx-auto my-6 w-full max-w-md space-y-4">
          <div>
            <p className="text-caption-1-semibold text-brand-gold-ink">3 Quick Steps on iPhone</p>
            <h2 className="mt-0.5 text-title-1-semibold text-brand-cream-ink">
              Add Shyama to Home Screen
            </h2>
            <p className="mt-1 text-body-regular text-brand-cream-ink/75">
              Save the boutique app first to explore Nail Studio slots and jewellery collections.
            </p>
          </div>

          {inAppBrowser ? (
            <div className="rounded-2xl border border-brand-gold/45 bg-brand-gold/15 p-3.5 text-caption-1-medium text-brand-cream-ink">
              You are inside an in-app browser. Tap the menu (⋯ or Share) and choose{' '}
              <strong>Open in Safari</strong> first so iOS shows &ldquo;Add to Home Screen&rdquo;.
            </div>
          ) : null}

          <div className="space-y-2.5">
            <div className="flex items-center gap-3.5 rounded-2xl border border-brand-forest/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest text-caption-1-semibold text-white">
                1
              </span>
              <p className="text-caption-1-regular text-brand-cream-ink">
                Tap{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-brand-cream-ink">
                  <RiShareForwardLine className="size-4" aria-hidden="true" /> Share
                </span>{' '}
                at the bottom of Safari
              </p>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-brand-forest/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest text-caption-1-semibold text-white">
                2
              </span>
              <p className="text-caption-1-regular text-brand-cream-ink">
                Scroll down and tap{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-brand-cream-ink">
                  <RiAddBoxLine className="size-4" aria-hidden="true" /> Add to Home Screen
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-brand-forest/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest text-caption-1-semibold text-white">
                3
              </span>
              <p className="text-caption-1-regular text-brand-cream-ink">
                Tap <strong>Add</strong> — then open <strong>Shyama</strong> from your Home Screen
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md space-y-2.5 text-center">
          <div className="rounded-2xl bg-brand-forest px-4 py-3 text-caption-1-medium text-brand-forest-ink shadow-sm">
            After tapping <strong>Add</strong>, launch <strong>Shyama</strong> from your Home Screen
          </div>
          <p className="text-caption-2-regular text-brand-cream-ink/70">
            Design &amp; Developed by Priyank Panchal
          </p>
        </div>
      </div>
    );
  }

  // Android / Chrome Full-Screen 1-Tap Install Gate (no browser bypass)
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install Shyama App"
      className="fixed inset-0 z-100 flex flex-col justify-between overflow-y-auto bg-brand-forest px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center text-white"
    >
      <div className="mx-auto w-full max-w-md pt-2 leading-none">
        <p className="font-serif text-[32px] font-semibold tracking-tight text-white">Shyama</p>
        <p className="mt-1 text-caption-1-medium text-brand-gold-soft">
          by Krishna Panchal
        </p>
      </div>

      <div className="mx-auto my-6 w-full max-w-md space-y-5">
        <div className="mx-auto size-24 overflow-hidden rounded-[26px] shadow-2xl ring-2 ring-brand-gold-soft/45">
          <Image
            src="/brand/customer/icon-192.png"
            alt="Shyama App Icon"
            width={96}
            height={96}
            className="size-full object-cover"
          />
        </div>

        <div className="space-y-2">
          <h2 className="text-title-1-semibold text-white">Install the Shyama App</h2>
          <p className="text-body-regular leading-relaxed text-white/80">
            Save Shyama to your phone for instant Nail Studio booking, Anti-Tarnish &amp; 18K
            jewellery browsing, and weekend pop-up updates.
          </p>
        </div>

        {androidManualHint || inAppBrowser ? (
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-left text-caption-1-regular text-white/90">
            <p className="inline-flex items-center gap-1.5 font-semibold text-brand-gold-soft">
              <RiSmartphoneLine className="size-4" aria-hidden="true" />
              <span>Install via Browser Menu</span>
            </p>
            <p className="mt-1">
              {inAppBrowser
                ? 'Tap ⋮ in the top-right and select "Open in Chrome", then tap "Install app" or "Add to Home screen".'
                : 'Tap ⋮ in Chrome’s top-right menu and select "Install app" or "Add to Home screen".'}
            </p>
          </div>
        ) : null}
      </div>

      <div className="mx-auto w-full max-w-md space-y-2.5">
        <button
          type="button"
          onClick={() => void handleAndroidInstall()}
          className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-cream px-5 text-body-medium font-semibold text-brand-cream-ink shadow-lg transition-colors duration-150 hover:brightness-95 active:brightness-90"
        >
          <RiDownloadCloud2Line className="size-5" aria-hidden="true" />
          <span>Install Shyama App</span>
        </button>

        <p className="pt-1 text-caption-1-regular text-white/80">
          Once installed, open <strong>Shyama</strong> from your Home Screen.
        </p>

        <p className="pt-1 text-caption-2-regular text-white/55">
          Design &amp; Developed by Priyank Panchal
        </p>
      </div>
    </div>
  );
}

export function InstallAppPrompt() {
  return (
    <Suspense fallback={null}>
      <InstallPromptInner />
    </Suspense>
  );
}
