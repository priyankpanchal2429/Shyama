import { RiWifiOffLine } from '@remixicon/react';
import { NavButton } from '@/components/ui/NavButton';

export default function AdminOfflinePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-border-button-default bg-background-primary-default">
        <RiWifiOffLine className="size-5 text-foreground-icon-secondary" aria-hidden="true" />
      </div>
      <p className="text-caption-1-semibold text-brand-gold-ink">Network required</p>
      <h1 className="mt-2 font-serif text-display-4 font-medium text-text-primary">
        Admin Console Offline
      </h1>
      <p className="mt-3 text-body-regular text-text-secondary">
        For security and data integrity, private customer records, appointment approvals, and
        inventory adjustments are disabled while offline and are never cached in browser storage.
      </p>
      <div className="mt-8">
        <NavButton href="/admin" variant="primary" size="medium">
          Retry connection
        </NavButton>
      </div>
    </div>
  );
}
