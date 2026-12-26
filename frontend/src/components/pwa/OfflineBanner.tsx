'use client';

import { RiWifiOffLine } from '@remixicon/react';
import { useOnlineStatus } from '@/hooks/use-online-status';

export function OfflineBanner({ scope }: { scope: 'customer' | 'admin' }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-center text-caption-1-medium text-amber-900 dark:text-amber-200"
    >
      <span className="inline-flex items-center justify-center gap-2">
        <RiWifiOffLine className="size-4 shrink-0" aria-hidden="true" />
        <span>
          {scope === 'admin'
            ? 'You are offline. Appointment approvals, stock adjustments, and studio changes are locked until connection returns.'
            : 'You are offline. Cached pages remain visible; booking appointments and account actions require an active connection.'}
        </span>
      </span>
    </div>
  );
}
