import type { ReactNode } from 'react';
import Link from 'next/link';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-forest sm:text-4xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          {subtitle}
        </p>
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
    <article className="group flex flex-col justify-between rounded-xl border border-hairline bg-white p-6 transition-colors hover:border-gold sm:p-8">
      <div>
        {eyebrow ? (
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
            {eyebrow}
          </p>
        ) : null}
        <h3 className="mt-2 font-serif text-2xl font-normal text-forest">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{description}</p>
        {children}
      </div>
      <div className="mt-6 pt-4 border-t border-hairline">
        <Link
          href={href}
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-forest transition-colors group-hover:text-gold-ink"
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">-&gt;</span>
        </Link>
      </div>
    </article>
  );
}
