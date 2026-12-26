'use client';

import { useEffect, useRef, useState, type ComponentType, type PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { cx } from '@/utils/cx';

export interface DockNavItem {
  href: string;
  label: string;
  mobileLabel: string;
  Icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  ActiveIcon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}

interface CustomerLiquidDockProps {
  items: readonly DockNavItem[];
  activeIndex: number;
}

const SPRING_CONFIG = {
  stiffness: 420,
  damping: 32,
  mass: 0.85,
};

/**
 * Apple HIG Liquid Glass floating bottom tab bar for the Customer PWA.
 * Features a translucent frosted dock over a scroll-edge fade band,
 * spring-driven droplet lens glide, horizontal touch scrubbing with haptic ticks,
 * and outline-to-filled icon swaps respecting prefers-reduced-motion.
 */
export function CustomerLiquidDock({ items, activeIndex }: CustomerLiquidDockProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [pressing, setPressing] = useState(false);

  const scrubStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    lastHoveredIndex: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    lastHoveredIndex: activeIndex,
  });

  const rawIndex = useMotionValue(activeIndex);
  const springIndex = useSpring(rawIndex, prefersReducedMotion ? { duration: 0 } : SPRING_CONFIG);
  const pressScale = useSpring(pressing ? 1.07 : 1, { stiffness: 520, damping: 30 });
  const indexVelocity = useVelocity(springIndex);

  const xPercent = useTransform(springIndex, (v) => `${v * 100}%`);
  const stretchScaleX = useTransform(indexVelocity, [-14, 0, 14], [1.14, 1, 1.14]);
  const combinedScaleX = useTransform(
    [pressScale, stretchScaleX],
    ([p, s]) => (prefersReducedMotion ? 1 : (p as number) * (s as number))
  );

  // Sync resting lens with route changes when not actively scrubbing
  useEffect(() => {
    if (!scrubStateRef.current.active) {
      rawIndex.set(activeIndex);
      setScrubIndex(null);
    }
  }, [activeIndex, rawIndex]);

  const displayedIndex = scrubIndex ?? activeIndex;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    scrubStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      lastHoveredIndex: activeIndex,
    };
    setPressing(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = scrubStateRef.current;
    if (!state.active || !trackRef.current) return;

    if (Math.abs(e.clientX - state.startX) > 6) {
      state.moved = true;
    }
    if (!state.moved) return;

    const rect = trackRef.current.getBoundingClientRect();
    const tabWidth = rect.width / items.length;
    if (tabWidth <= 0) return;

    const continuousIdx = Math.max(
      0,
      Math.min(items.length - 1, (e.clientX - rect.left) / tabWidth - 0.5)
    );
    rawIndex.set(continuousIdx);

    const nearest = Math.round(continuousIdx);
    if (nearest !== state.lastHoveredIndex) {
      state.lastHoveredIndex = nearest;
      setScrubIndex(nearest);
      if (typeof navigator !== 'undefined') {
        navigator.vibrate?.(8);
      }
    }
  };

  const finishScrub = () => {
    const state = scrubStateRef.current;
    if (!state.active) return;

    const didMove = state.moved;
    const targetIdx = Math.max(0, Math.min(items.length - 1, Math.round(rawIndex.get())));
    state.active = false;
    setPressing(false);

    if (didMove) {
      rawIndex.set(targetIdx);
      setScrubIndex(null);
      const destination = items[targetIdx];
      if (destination && targetIdx !== activeIndex) {
        router.push(destination.href);
      }
    } else {
      setScrubIndex(null);
    }

    window.setTimeout(() => {
      scrubStateRef.current.moved = false;
    }, 30);
  };

  return (
    <>
      {/* Gentle bottom scroll-edge fade band per Apple HIG Liquid Glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24 bg-gradient-to-t from-background-full/90 via-background-full/45 to-transparent md:hidden"
      />

      <div
        aria-label="Mobile navigation"
        className="fixed inset-x-3 z-50 md:hidden"
        style={{ bottom: 'calc(0.625rem + var(--shyama-safe-bottom))' }}
      >
        <nav className="shyama-liquid-glass relative rounded-full border border-separator-border p-1.5">
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishScrub}
            onPointerCancel={finishScrub}
            className="relative grid grid-cols-5 touch-pan-y select-none"
          >
            {/* Spring Liquid Glass Droplet Selection Lens */}
            <motion.span
              aria-hidden="true"
              className="shyama-liquid-lens pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-full bg-brand-forest/10 ring-1 ring-inset ring-black/6 dark:bg-white/14 dark:ring-white/16"
              style={{
                x: xPercent,
                scaleX: combinedScaleX,
                scaleY: prefersReducedMotion ? 1 : pressScale,
                transformOrigin: 'center',
              }}
            />

            {items.map((item, idx) => {
              const active = idx === displayedIndex;
              const Glyph = active ? item.ActiveIcon : item.Icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    if (scrubStateRef.current.moved) {
                      e.preventDefault();
                      return;
                    }
                    if (typeof navigator !== 'undefined') {
                      navigator.vibrate?.(6);
                    }
                  }}
                  aria-current={idx === activeIndex ? 'page' : undefined}
                  className={cx(
                    'relative z-10 flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                    active
                      ? 'text-brand-forest dark:text-brand-gold-soft'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  <motion.span
                    key={`${item.href}-${active ? 'fill' : 'line'}`}
                    initial={active && !prefersReducedMotion ? { scale: 0.84 } : false}
                    animate={{ scale: 1 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 520, damping: 24 }
                    }
                    className="flex items-center justify-center"
                  >
                    <Glyph className="size-5" aria-hidden="true" />
                  </motion.span>
                  <span
                    className={cx(
                      'text-[11px] leading-none',
                      active ? 'font-semibold' : 'font-medium'
                    )}
                  >
                    {item.mobileLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}
