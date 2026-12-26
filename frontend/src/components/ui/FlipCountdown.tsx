'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/utils/cx';

interface FlipCountdownProps {
  /** ISO 8601 start timestamp of the next upcoming pop-up event. */
  targetIso?: string;
  compact?: boolean;
  className?: string;
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

interface ClockState {
  current: TimeParts;
  previous: TimeParts;
  tick: number;
}

function computeParts(targetIso?: string): TimeParts {
  if (!targetIso) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00' };
  }
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

function FlipUnit({
  value,
  previousValue,
  flipTick,
  label,
  compact = false,
}: {
  value: string;
  previousValue: string;
  flipTick: number;
  label: string;
  compact?: boolean;
}) {
  const changed = previousValue !== value && flipTick > 0;
  const digitClasses = compact
    ? 'font-semibold tracking-tight tabular-nums text-[19px] sm:text-title-2-semibold'
    : 'font-semibold tracking-tight tabular-nums text-title-1-semibold sm:text-display-3-semibold';

  return (
    <div className={cx('flex min-w-0 flex-col items-center', compact ? 'gap-1' : 'gap-1.5 sm:gap-2')}>
      <div
        className={cx(
          'shyama-flip-perspective relative w-full min-w-0 select-none rounded-xl bg-brand-tile-dark text-brand-tile-dark-ink shadow-sm',
          compact ? 'h-12 sm:h-14' : 'h-16 sm:h-24'
        )}
      >
        {/* Static top half shows target digit */}
        <div className="shyama-flip-half shyama-flip-top bg-white/[0.04]">
          <div className={cx('flex h-[200%] w-full items-center justify-center', digitClasses)}>
            {value}
          </div>
        </div>

        {/* Static bottom half holds previous digit until animated lower flap covers it */}
        <div className="shyama-flip-half shyama-flip-bottom">
          <div
            className={cx(
              'flex h-[200%] w-full -translate-y-1/2 items-center justify-center',
              digitClasses
            )}
          >
            {changed ? previousValue : value}
          </div>
        </div>

        {/* Animated 3D split flaps whenever this unit's digit changes */}
        {changed ? (
          <div
            key={`fold-${flipTick}-${value}`}
            aria-hidden="true"
            className="shyama-flip-half shyama-flip-top animate-shyama-flip-top z-20 bg-brand-tile-dark bg-white/[0.05]"
          >
            <div className={cx('flex h-[200%] w-full items-center justify-center', digitClasses)}>
              {previousValue}
            </div>
          </div>
        ) : null}

        {changed ? (
          <div
            key={`drop-${flipTick}-${value}`}
            aria-hidden="true"
            className="shyama-flip-half shyama-flip-bottom animate-shyama-flip-bottom z-20 bg-brand-tile-dark"
          >
            <div
              className={cx(
                'flex h-[200%] w-full -translate-y-1/2 items-center justify-center',
                digitClasses
              )}
            >
              {value}
            </div>
          </div>
        ) : null}

        {/* Mechanical hinge crease & side pins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-30 h-px -translate-y-1/2 bg-black/50"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1/2 z-30 h-2 w-0.5 -translate-y-1/2 rounded-r bg-black/65"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 z-30 h-2 w-0.5 -translate-y-1/2 rounded-l bg-black/65"
        />
      </div>
      <span className="text-xs font-medium text-text-secondary">{label}</span>
    </div>
  );
}

/**
 * 3D split-flap countdown display for the Next Pop-up Store.
 * Ticks live in 1s intervals whenever a valid `targetIso` event date is supplied.
 */
export function FlipCountdown({ targetIso, compact = false, className }: FlipCountdownProps) {
  const [clock, setClock] = useState<ClockState>(() => {
    const initial = computeParts(targetIso);
    return { current: initial, previous: initial, tick: 0 };
  });

  useEffect(() => {
    const syncInitial = computeParts(targetIso);
    setClock({ current: syncInitial, previous: syncInitial, tick: 0 });
    if (!targetIso) return;

    const timer = window.setInterval(() => {
      const next = computeParts(targetIso);
      setClock((prev) => {
        if (
          next.days === prev.current.days &&
          next.hours === prev.current.hours &&
          next.minutes === prev.current.minutes &&
          next.seconds === prev.current.seconds
        ) {
          return prev;
        }
        return {
          previous: prev.current,
          current: next,
          tick: prev.tick + 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetIso]);

  return (
    <div className={cx('min-w-0', compact ? 'space-y-1.5' : 'space-y-3', className)}>
      <div className={cx('grid min-w-0 grid-cols-4', compact ? 'gap-2' : 'gap-2.5 sm:gap-3')}>
        <FlipUnit
          value={clock.current.days}
          previousValue={clock.previous.days}
          flipTick={clock.tick}
          label="Days"
          compact={compact}
        />
        <FlipUnit
          value={clock.current.hours}
          previousValue={clock.previous.hours}
          flipTick={clock.tick}
          label={compact ? 'Hrs' : 'Hours'}
          compact={compact}
        />
        <FlipUnit
          value={clock.current.minutes}
          previousValue={clock.previous.minutes}
          flipTick={clock.tick}
          label={compact ? 'Min' : 'Mins'}
          compact={compact}
        />
        <FlipUnit
          value={clock.current.seconds}
          previousValue={clock.previous.seconds}
          flipTick={clock.tick}
          label={compact ? 'Sec' : 'Secs'}
          compact={compact}
        />
      </div>
      {!targetIso ? (
        <p className="text-center text-caption-1-regular text-text-tertiary">
          Countdown activates once the next pop-up date is published
        </p>
      ) : null}
    </div>
  );
}
