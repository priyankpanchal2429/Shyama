import { RiWifiOffLine } from '@remixicon/react';
import { NavButton } from '@/components/ui/NavButton';

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-border-button-default bg-background-primary-default">
        <RiWifiOffLine className="size-5 text-foreground-icon-secondary" aria-hidden="true" />
      </div>
      <p className="text-caption-1-semibold text-brand-gold-ink">Connection unavailable</p>
      <h1 className="mt-2 font-serif text-display-4 font-medium text-text-primary">
        You are currently offline
      </h1>
      <p className="mt-3 text-body-regular text-text-secondary">
        Public boutique pages you have already visited remain available, while live appointment
        booking and account details require an active connection.
      </p>
      <div className="mt-8">
        <NavButton href="/" variant="primary" size="medium">
          Return home
        </NavButton>
      </div>
    </div>
  );
}
