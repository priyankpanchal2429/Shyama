import type { ReactNode } from 'react';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cx(
        'max-w-2xl space-y-1',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className,
      )}
    >
      <p className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</p>
      <h2 className="text-title-1-semibold tracking-tight text-text-primary sm:text-display-4-semibold">
        {title}
      </h2>
      {subtitle ? (
        <p className="text-body-regular text-text-secondary">{subtitle}</p>
      ) : null}
    </div>
  );
}

interface EditorialCardProps {
  eyebrow?: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  children?: ReactNode;
}

export function EditorialCard({
  eyebrow,
  title,
  description,
  href,
  ctaLabel,
  children,
}: EditorialCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-3xl border border-separator-border bg-background-secondary-default p-6">
      <div className="space-y-2">
        {eyebrow ? (
          <p className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</p>
        ) : null}
        <h3 className="text-title-2-semibold text-text-primary">{title}</h3>
        <p className="text-body-regular text-text-secondary">{description}</p>
        {children}
      </div>
      <div className="mt-5 pt-3">
        <NavButton
          href={href}
          variant="primary"
          size="small"
          trailingIconName="arrow-right"
          className="rounded-full px-4"
        >
          {ctaLabel}
        </NavButton>
      </div>
    </article>
  );
}
