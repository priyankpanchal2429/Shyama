'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';

const LAUNCH_SPLASH_KEY = 'shyama:launch-splash';
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type SplashPhase = 'showing' | 'fading' | 'done';

function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches
  );
}

/**
 * Full-screen Deep Forest Green app opening splash:
 * reveals the official transparent Shyama logo + "By Krishna Panchal",
 * holds for 2 seconds, then fades away smoothly into the live Home page.
 * Plays once per fresh session and yields automatically to the ?install=1 QR gate.
 */
export function AppLaunchSplash() {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<SplashPhase>('showing');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const installGateActive = params.get('install') === '1' && !isStandaloneDisplay();
    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(LAUNCH_SPLASH_KEY) === '1';
    } catch {
      // Ignore storage access restrictions
    }

    if (installGateActive || alreadyShown || prefersReducedMotion) {
      setPhase('done');
      return;
    }

    try {
      window.sessionStorage.setItem(LAUNCH_SPLASH_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    // ~700ms entrance reveal + 2000ms hold = fade out at 2700ms
    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, 2700);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 3180);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [prefersReducedMotion]);

  if (phase === 'done') return null;

  return (
    <motion.div
      aria-label="Opening Shyama"
      role="presentation"
      initial={{ opacity: 1, scale: 1 }}
      animate={phase === 'fading' ? { opacity: 0, scale: 1.02 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.48, ease: EASE_OUT }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-between bg-brand-forest px-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center text-white select-none"
    >
      <div className="h-4" aria-hidden="true" />

      <div className="flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.52, delay: 0.08, ease: EASE_OUT }}
        >
          <Image
            src="/brand/shyama-logo-light.png"
            alt="Shyama Nails & Jewels"
            width={260}
            height={112}
            priority
            className="h-auto w-56 max-w-full object-contain sm:w-64"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.42, delay: 0.36, ease: EASE_OUT }}
          className="mt-5 h-px w-20 origin-center bg-brand-gold-soft/55"
        />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.46, ease: EASE_OUT }}
          className="mt-4 text-body-medium tracking-wide text-brand-gold-soft"
        >
          By Krishna Panchal
        </motion.p>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="text-xs text-white/45"
      >
        Design &amp; Developed by Priyank Panchal
      </motion.p>
    </motion.div>
  );
}
