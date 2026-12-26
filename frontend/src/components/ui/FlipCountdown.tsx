'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/utils/cx';

interface FlipCountdownProps {
  /** ISO 8601 start timestamp of the next upcoming pop-up event. */
  targetIso?: string;
  className?: string;
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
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

function FlipUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 sm:gap-2">
      <div
        key={value}
        className="relative flex h-16 w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-tile-dark text-brand-tile-dark-ink shadow-md sm:h-24"
      >
        {/* Top half sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b border-black/40 bg-white/[0.04]"
        />
        {/* Side hinge notches */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1/2 h-2.5 w-1 -translate-y-1/2 rounded-r bg-black/50"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 h-2.5 w-1 -translate-y-1/2 rounded-l bg-black/50"
        />
        <span className="relative z-10 text-title-1-semibold tracking-tight tabular-nums sm:text-display-3">
          {value}
        </span>
      </div>
      <span className="text-caption-2-medium text-text-secondary sm:text-caption-1-medium">
        {label}
      </span>
    </div>
  );
}

/**
 * Split-flap style countdown display for the Next Pop-up Store.
 * Ticks live in 1s intervals whenever a valid `targetIso` event date is supplied.
 */
export function FlipCountdown({ targetIso, className }: FlipCountdownProps) {
  const [parts, setParts] = useState<TimeParts>(() => computeParts(targetIso));

  useEffect(() => {
    setParts(computeParts(targetIso));
    if (!targetIso) return;

    const timer = window.setInterval(() => {
      setParts(computeParts(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return (
    <div className={cx('space-y-3', className)}>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        <FlipUnit value={parts.days} label="Days" />
        <FlipUnit value={parts.hours} label="Hours" />
        <FlipUnit value={parts.minutes} label="Mins" />
        <FlipUnit value={parts.seconds} label="Secs" />
      </div>
      {!targetIso ? (
        <p className="text-center text-caption-1-regular text-text-tertiary">
          Countdown activates once the next pop-up date is published.
        </p>
      ) : null}
    </div>
  );
}
