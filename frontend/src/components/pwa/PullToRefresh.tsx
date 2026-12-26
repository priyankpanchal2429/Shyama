'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowDownLine, RiCheckLine, RiWifiOffLine } from '@remixicon/react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { cx } from '@/utils/cx';

type PullStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done' | 'offline';

interface PullToRefreshProps {
  children: ReactNode;
  topFill?: 'forest' | 'surface';
}

const THRESHOLD_PX = 68;
const MAX_PULL_PX = 112;
const RING_CIRCUMFERENCE = 69.115;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Dispatched on pull-to-refresh so pages re-fetch live data in-place with zero flicker. */
export const SHYAMA_REFRESH_EVENT = 'shyama:refresh';

function hasScrolledAncestor(node: EventTarget | null): boolean {
  let el = node instanceof HTMLElement ? node : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true') {
      return true;
    }
    if (el.scrollTop > 1) {
      const overflowY = window.getComputedStyle(el).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

function isEditableTarget(node: EventTarget | null): boolean {
  if (!(node instanceof HTMLElement)) return false;
  const tag = node.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable;
}

async function syncServiceWorkerAndCaches(): Promise<boolean> {
  let hasWaitingUpdate = false;
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map(async (reg) => {
          try {
            await reg.update();
            if (reg.waiting) {
              hasWaitingUpdate = true;
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          } catch {
            // Best-effort SW check
          }
        })
      );
    }

    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith('shyama-'))
          .map(async (key) => {
            const cache = await caches.open(key);
            const requests = await cache.keys();
            await Promise.all(
              requests
                .filter((req) => {
                  const url = new URL(req.url);
                  return (
                    req.mode === 'navigate' ||
                    (!url.pathname.startsWith('/_next/static/') &&
                      !url.pathname.startsWith('/images/') &&
                      !url.pathname.startsWith('/brand/'))
                  );
                })
                .map((req) => cache.delete(req))
            );
          })
      );
    }
  } catch {
    // Ignore storage/SW errors in restricted browsers
  }
  return hasWaitingUpdate;
}

/**
 * 60fps GPU-driven Pull-to-Refresh wrapper:
 * Uses Framer Motion MotionValue during touch drag (zero React re-renders per frame)
 * and re-fetches live data in-place without flashing or reloading the full DOM unless a
 * new service worker version actually arrived.
 */
export function PullToRefresh({ children, topFill = 'surface' }: PullToRefreshProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<PullStatus>('idle');

  const statusRef = useRef<PullStatus>('idle');
  const pullY = useMotionValue(0);

  const pillY = useTransform(pullY, (v) => Math.max(-48, v - 44));
  const pillOpacity = useTransform(pullY, [0, 14, 48], [0, 0.7, 1]);
  const ringDashOffset = useTransform(pullY, (v) => {
    const progress = Math.min(1, v / THRESHOLD_PX);
    return RING_CIRCUMFERENCE * (1 - progress * 0.85);
  });

  const gestureRef = useRef<{
    tracking: boolean;
    axis: 'pending' | 'vertical' | 'abort';
    startX: number;
    startY: number;
    hapticFired: boolean;
  }>({
    tracking: false,
    axis: 'pending',
    startX: 0,
    startY: 0,
    hapticFired: false,
  });

  const setPullStatus = useCallback((next: PullStatus) => {
    if (statusRef.current !== next) {
      statusRef.current = next;
      setStatus(next);
    }
  }, []);

  const settleBack = useCallback(
    (delayMs = 0) => {
      window.setTimeout(() => {
        const ctrl = animate(pullY, 0, {
          duration: prefersReducedMotion ? 0.08 : 0.34,
          ease: EASE_OUT,
        });
        void ctrl.then(() => setPullStatus('idle'));
      }, delayMs);
    },
    [prefersReducedMotion, pullY, setPullStatus]
  );

  const executeRefresh = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPullStatus('offline');
      animate(pullY, 54, { duration: 0.2, ease: EASE_OUT });
      settleBack(800);
      return;
    }

    setPullStatus('refreshing');
    animate(pullY, 56, { duration: prefersReducedMotion ? 0.08 : 0.24, ease: EASE_OUT });

    window.dispatchEvent(new CustomEvent(SHYAMA_REFRESH_EVENT));
    router.refresh();

    const [hasNewBuild] = await Promise.all([
      syncServiceWorkerAndCaches(),
      new Promise((resolve) => window.setTimeout(resolve, 560)),
    ]);

    if (hasNewBuild) {
      setPullStatus('done');
      window.setTimeout(() => window.location.reload(), 260);
      return;
    }

    setPullStatus('done');
    settleBack(320);
  }, [prefersReducedMotion, pullY, router, setPullStatus, settleBack]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      if (statusRef.current === 'refreshing' || statusRef.current === 'done') return;
      if (e.touches.length !== 1) return;
      if (window.scrollY > 1) return;
      if (isEditableTarget(e.target) || hasScrolledAncestor(e.target)) return;

      const touch = e.touches[0];
      if (!touch) return;
      gestureRef.current = {
        tracking: true,
        axis: 'pending',
        startX: touch.clientX,
        startY: touch.clientY,
        hapticFired: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const g = gestureRef.current;
      if (!g.tracking || statusRef.current === 'refreshing' || statusRef.current === 'done') return;
      const touch = e.touches[0];
      if (!touch) return;

      const dx = touch.clientX - g.startX;
      const dy = touch.clientY - g.startY;

      if (g.axis === 'pending') {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) >= Math.abs(dy) || dy <= 0 || window.scrollY > 1) {
          g.axis = 'abort';
          g.tracking = false;
          return;
        }
        g.axis = 'vertical';
      }

      if (g.axis !== 'vertical') return;
      if (dy <= 0) {
        pullY.set(0);
        setPullStatus('idle');
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      // Smooth asymptotic rubber-band curve with zero React re-renders per frame
      const damped = MAX_PULL_PX * (1 - Math.exp(-dy / 160));
      pullY.set(damped);

      if (damped >= THRESHOLD_PX) {
        if (!g.hapticFired) {
          g.hapticFired = true;
          navigator.vibrate?.(12);
        }
        setPullStatus('ready');
      } else {
        setPullStatus('pulling');
      }
    };

    const onTouchEnd = () => {
      const g = gestureRef.current;
      if (!g.tracking) return;
      g.tracking = false;

      if (g.axis === 'vertical' && pullY.get() >= THRESHOLD_PX) {
        void executeRefresh();
      } else if (pullY.get() > 0) {
        settleBack(0);
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [executeRefresh, pullY, setPullStatus, settleBack]);

  const active = status !== 'idle';
  const label =
    status === 'ready'
      ? 'Release to update'
      : status === 'refreshing'
        ? 'Updating'
        : status === 'done'
          ? 'Updated'
          : status === 'offline'
            ? 'Offline'
            : 'Pull to refresh';

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      {active && topFill === 'forest' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-20 h-32 bg-brand-forest md:hidden"
        />
      ) : null}

      {/* Floating Pill driven by MotionValue (zero layout jitter) */}
      <motion.div
        aria-live="polite"
        aria-hidden={!active}
        style={{ y: pillY, opacity: pillOpacity }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-separator-border bg-background-primary-default px-3.5 py-1.5 text-brand-forest shadow-md dark:text-brand-gold-soft">
          <div className="relative flex size-5 items-center justify-center">
            {status === 'offline' ? (
              <RiWifiOffLine className="size-3.5" aria-hidden="true" />
            ) : (
              <>
                <svg
                  className={cx('size-5 -rotate-90', status === 'refreshing' && 'shyama-ptr-spin')}
                  viewBox="0 0 28 28"
                  aria-hidden="true"
                >
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.16"
                    strokeWidth="2.4"
                  />
                  <motion.circle
                    cx="14"
                    cy="14"
                    r="11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    style={{
                      strokeDashoffset:
                        status === 'refreshing'
                          ? RING_CIRCUMFERENCE * 0.28
                          : status === 'done'
                            ? 0
                            : ringDashOffset,
                    }}
                  />
                </svg>
                {status === 'done' ? (
                  <RiCheckLine className="absolute size-3" aria-hidden="true" />
                ) : status !== 'refreshing' ? (
                  <RiArrowDownLine
                    className={cx(
                      'absolute size-3 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      status === 'ready' && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                ) : null}
              </>
            )}
          </div>
          <span className="text-xs font-semibold">{label}</span>
        </div>
      </motion.div>

      <motion.div style={{ y: pullY }} className="min-w-0">
        {children}
      </motion.div>
    </div>
  );
}
