'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  RiAddBoxLine,
  RiArrowRightLine,
  RiDownloadCloud2Line,
  RiShareForwardLine,
  RiSmartphoneLine,
} from '@remixicon/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_STORAGE_KEY = 'shyama:qr-install-dismissed';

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

    const alreadyDismissed = window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    if (alreadyDismissed) return;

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
      if (openedFromQr && !alreadyDismissed) {
        setVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, [openedFromQr]);

  // Lock background scroll while full-screen QR install gate is visible
  useEffect(() => {
    if (!visible || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  const dismissToMainPage = () => {
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in strict private browsing
    }
    setVisible(false);
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) {
      setAndroidManualHint(true);
      return;
    }
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === 'accepted') {
      dismissToMainPage();
    } else {
      setAndroidManualHint(true);
    }
  };

  // iOS Safari Full-Screen Home Screen Install Guide
  if (platform === 'ios') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Shyama to iPhone Home Screen"
        className="fixed inset-0 z-100 flex flex-col justify-between overflow-y-auto bg-[#F8F5EF] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-[#14221B]"
      >
        <div className="mx-auto flex w-full max-w-md items-center justify-between pt-2">
          <div className="leading-none">
            <p className="font-serif text-[28px] font-semibold tracking-tight text-[#143125]">
              Shyama
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.06em] text-[#9E782F]">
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
            <p className="text-caption-1-semibold text-[#9E782F]">3 Quick Steps on iPhone</p>
            <h2 className="mt-0.5 text-title-1-semibold text-[#14221B]">
              Add Shyama to Home Screen
            </h2>
            <p className="mt-1 text-body-regular text-[#5A6B62]">
              Save the boutique app for quick Nail Studio bookings and jewellery enquiries.
            </p>
          </div>

          {inAppBrowser ? (
            <div className="rounded-2xl border border-[#C5A059]/50 bg-[#FDF5E2] p-3.5 text-caption-1-medium text-[#8A5B14]">
              You are inside an in-app browser. Tap the menu (⋯ or Share) and choose{' '}
              <strong>Open in Safari</strong> first so iOS shows &ldquo;Add to Home Screen&rdquo;.
            </div>
          ) : null}

          <div className="space-y-2.5">
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#143125]/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#143125] text-caption-1-semibold text-white">
                1
              </span>
              <p className="text-caption-1-regular text-[#14221B]">
                Tap{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[#143125]">
                  <RiShareForwardLine className="size-4" aria-hidden="true" /> Share
                </span>{' '}
                at the bottom of Safari
              </p>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#143125]/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#143125] text-caption-1-semibold text-white">
                2
              </span>
              <p className="text-caption-1-regular text-[#14221B]">
                Scroll down and tap{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[#143125]">
                  <RiAddBoxLine className="size-4" aria-hidden="true" /> Add to Home Screen
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#143125]/10 bg-white p-3.5 shadow-2xs">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#143125] text-caption-1-semibold text-white">
                3
              </span>
              <p className="text-caption-1-regular text-[#14221B]">
                Tap <strong>Add</strong> — then open <strong>Shyama</strong> from your Home Screen
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md space-y-2.5 text-center">
          <button
            type="button"
            onClick={dismissToMainPage}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#143125] px-5 text-body-medium font-semibold text-white shadow-md transition-all active:brightness-95"
          >
            <span>Open Main Storefront</span>
            <RiArrowRightLine className="size-4" aria-hidden="true" />
          </button>
          <p className="text-[11px] text-[#5A6B62]">Design &amp; Developed by Priyank Panchal</p>
        </div>
      </div>
    );
  }

  // Android / Chrome Full-Screen 1-Tap Install Gate
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install Shyama App"
      className="fixed inset-0 z-100 flex flex-col justify-between overflow-y-auto bg-[#143125] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center text-white"
    >
      <div className="mx-auto w-full max-w-md pt-2 leading-none">
        <p className="font-serif text-[32px] font-semibold tracking-tight text-white">Shyama</p>
        <p className="mt-1 text-xs font-medium tracking-[0.06em] text-[#DFC78F]">
          by Krishna Panchal
        </p>
      </div>

      <div className="mx-auto my-6 w-full max-w-md space-y-5">
        <div className="mx-auto size-24 overflow-hidden rounded-[26px] shadow-2xl ring-2 ring-[#DFC78F]/45">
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
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#DFC78F]">
              <RiSmartphoneLine className="size-4" aria-hidden="true" />
              <span>Quick Manual Install</span>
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
          className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F8F5EF] px-5 text-body-medium font-semibold text-[#143125] shadow-lg transition-all active:brightness-95"
        >
          <RiDownloadCloud2Line className="size-5" aria-hidden="true" />
          <span>Install Shyama App</span>
        </button>

        <button
          type="button"
          onClick={dismissToMainPage}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/25 text-caption-1-medium text-white/85 transition-colors hover:bg-white/10 active:brightness-95"
        >
          <span>Continue in Browser</span>
          <RiArrowRightLine className="size-4" aria-hidden="true" />
        </button>

        <p className="pt-1 text-[11px] text-white/55">Design &amp; Developed by Priyank Panchal</p>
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
