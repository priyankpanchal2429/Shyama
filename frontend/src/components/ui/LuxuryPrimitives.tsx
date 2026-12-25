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
        'max-w-2xl space-y-2',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className,
      )}
    >
      <p className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</p>
      <h2 className="font-serif text-display-4 font-medium tracking-tight text-text-primary sm:text-display-3">
        {title}
      </h2>
      {subtitle ? (
        <p className="text-body-regular leading-relaxed text-text-secondary">{subtitle}</p>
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
    <article className="flex flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card transition-colors duration-150 hover:border-border-button-hover">
      <div className="space-y-3">
        {eyebrow ? (
          <p className="text-caption-1-semibold text-brand-gold-ink">{eyebrow}</p>
        ) : null}
        <h3 className="font-serif text-title-1-medium text-text-primary">{title}</h3>
        <p className="text-body-regular leading-relaxed text-text-secondary">{description}</p>
        {children}
      </div>
      <div className="mt-6 border-t border-separator-border pt-4">
        <NavButton
          href={href}
          variant="ghost"
          size="small"
          trailingIconName="arrow-right"
        >
          {ctaLabel}
        </NavButton>
      </div>
    </article>
  );
}
