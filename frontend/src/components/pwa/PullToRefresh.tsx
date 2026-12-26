'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { RiArrowDownLine, RiCheckLine, RiWifiOffLine } from '@remixicon/react';
import { cx } from '@/utils/cx';

type PullStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done' | 'offline';

interface PullToRefreshProps {
  children: ReactNode;
  /** Fills the pull-down reveal band with Forest Green on customer hero screens. */
  topFill?: 'forest' | 'surface';
}

const THRESHOLD_PX = 72;
const MAX_PULL_PX = 108;
const RING_CIRCUMFERENCE = 69.115;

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

async function syncServiceWorkerAndCaches(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map(async (reg) => {
          try {
            await reg.update();
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          } catch {
            // Best-effort SW update check
          }
        })
      );
    }

    // Clear only cached navigation documents so next reload fetches latest HTML & chunks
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
}

/**
 * Pure gesture-driven Pull-to-Refresh wrapper for Customer and Admin PWAs.
 * No permanent button is shown; pulling down at scroll top checks for new SW builds,
 * clears stale document caches, and reloads cleanly with a radial progress indicator.
 */
export function PullToRefresh({ children, topFill = 'surface' }: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pullPx, setPullPx] = useState(0);
  const [status, setStatus] = useState<PullStatus>('idle');

  const statusRef = useRef<PullStatus>('idle');
  const pullPxRef = useRef(0);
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

  const updateState = useCallback((nextStatus: PullStatus, nextPull: number) => {
    statusRef.current = nextStatus;
    pullPxRef.current = nextPull;
    setStatus(nextStatus);
    setPullPx(nextPull);
  }, []);

  const executeRefresh = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      updateState('offline', 56);
      window.setTimeout(() => updateState('idle', 0), 800);
      return;
    }

    updateState('refreshing', 60);
    await Promise.all([
      syncServiceWorkerAndCaches(),
      new Promise((resolve) => window.setTimeout(resolve, 600)),
    ]);

    updateState('done', 60);
    window.setTimeout(() => {
      window.location.reload();
    }, 240);
  }, [updateState]);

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
        updateState('idle', 0);
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const damped = Math.min(MAX_PULL_PX, Math.round(dy * 0.48));
      if (damped >= THRESHOLD_PX) {
        if (!g.hapticFired) {
          g.hapticFired = true;
          navigator.vibrate?.(12);
        }
        updateState('ready', damped);
      } else {
        updateState('pulling', damped);
      }
    };

    const onTouchEnd = () => {
      const g = gestureRef.current;
      if (!g.tracking) return;
      g.tracking = false;

      if (g.axis === 'vertical' && pullPxRef.current >= THRESHOLD_PX) {
        void executeRefresh();
      } else if (pullPxRef.current > 0) {
        updateState('idle', 0);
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
  }, [executeRefresh, updateState]);

  const active = status !== 'idle' || pullPx > 0;
  const progress = Math.min(1, pullPx / THRESHOLD_PX);
  const dashOffset =
    status === 'refreshing'
      ? RING_CIRCUMFERENCE * 0.28
      : status === 'done'
        ? 0
        : RING_CIRCUMFERENCE * (1 - progress * 0.85);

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
      {/* Seamless overscroll backdrop at very top of page */}
      {active && topFill === 'forest' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-20 h-32 bg-brand-forest md:hidden"
        />
      ) : null}

      {/* Floating Pull-to-Refresh Pill (strictly hidden unless pulling/refreshing) */}
      <div
        aria-live="polite"
        aria-hidden={!active}
        className={cx(
          'pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-[max(0.75rem,env(safe-area-inset-top))] transition-opacity duration-150',
          active ? 'opacity-100' : 'opacity-0'
        )}
        style={
          active
            ? {
                transform: `translateY(${Math.max(0, pullPx - 44)}px)`,
                transition:
                  status === 'pulling' || status === 'ready'
                    ? 'opacity 120ms ease'
                    : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
              }
            : undefined
        }
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-separator-border bg-brand-cream px-3.5 py-1.5 text-brand-cream-ink shadow-md">
          <div className="relative flex size-5 items-center justify-center">
            {status === 'offline' ? (
              <RiWifiOffLine className="size-3.5 text-brand-cream-ink" aria-hidden="true" />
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
                    stroke="rgb(20 49 37 / 0.16)"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                {status === 'done' ? (
                  <RiCheckLine className="absolute size-3 text-brand-cream-ink" aria-hidden="true" />
                ) : status !== 'refreshing' ? (
                  <RiArrowDownLine
                    className={cx(
                      'absolute size-3 text-brand-cream-ink transition-transform duration-150',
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
      </div>

      {/* Content shifts down smoothly during pull and snaps back to transform-free idle */}
      <div
        className="min-w-0"
        style={
          active
            ? {
                transform: `translateY(${pullPx}px)`,
                transition:
                  status === 'pulling' || status === 'ready'
                    ? 'none'
                    : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
}
