import { RiInboxLine } from '@remixicon/react';
import { Divider } from '@/components/base/divider/divider';

interface ModulePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  phaseNote: string;
}

export function ModulePlaceholder({
  eyebrow,
  title,
  description,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1">
        <p className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</p>
        <h1 className="text-title-1-semibold tracking-tight text-text-primary sm:text-display-4-semibold">
          {title}
        </h1>
        <p className="max-w-xl text-body-regular text-text-secondary">{description}</p>
      </div>

      <Divider />

      <div className="flex flex-col items-center justify-center rounded-3xl border border-separator-border bg-background-secondary-default px-6 py-14 text-center">
        <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-background-primary-default shadow-2xs">
          <RiInboxLine className="size-5 text-foreground-icon-secondary" aria-hidden="true" />
        </div>
        <p className="text-body-medium text-text-primary">No records yet</p>
        <p className="mt-1 text-caption-1-regular text-text-secondary">
          Live records appear once backend services connect.
        </p>
      </div>
    </div>
  );
}
