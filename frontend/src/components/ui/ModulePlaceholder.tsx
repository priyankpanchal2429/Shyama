import { RiTimeLine } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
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
  phaseNote,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</span>
          <Chip variant="caption" color="soft">
            Phase 5–6 integration
          </Chip>
        </div>
        <h1 className="font-serif text-display-4 font-medium text-text-primary">{title}</h1>
        <p className="max-w-2xl text-body-regular text-text-secondary">{description}</p>
      </div>

      <Divider />

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
        <div className="flex items-start gap-3">
          <RiTimeLine className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-body-medium text-text-primary">API connection pending</p>
            <p className="text-body-regular text-text-secondary">{phaseNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
