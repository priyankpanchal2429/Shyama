'use client';

import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { BrandLogo } from '@/components/brand/BrandLogo';

interface CustomerHeroHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  hideEyebrowOnMobile?: boolean;
  rightSlot?: ReactNode;
}

/**
 * Shared curved Deep Forest Green header across Customer PWA pages.
 * Renders the transparent official logo + theme toggle inside the header card on mobile
 * so every primary tab shares an identical, seamless top section without double headers.
 */
export function CustomerHeroHeader({
  eyebrow,
  title,
  subtitle,
  hideEyebrowOnMobile = false,
  rightSlot,
}: CustomerHeroHeaderProps) {
  return (
    <section className="relative overflow-hidden rounded-b-[30px] bg-brand-forest px-4 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-brand-forest-ink shadow-md sm:px-6 md:rounded-3xl md:px-8 md:py-8">
      {/* Subtle Warm-Gold Botanical Hairline Arcs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-brand-gold/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -top-4 size-28 rounded-full border border-brand-gold/15"
      />

      {/* Consistent Mobile Top Row: Transparent Official Logo + Theme Toggle */}
      <div className="relative mb-4 flex items-center justify-between gap-3 md:hidden">
        <BrandLogo surface="dark" priority className="h-9" />
        <ThemeToggle appearance="segmented" size="small" />
      </div>

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-5">
        <div className="space-y-1">
          {eyebrow ? (
            <p
              className={
                hideEyebrowOnMobile
                  ? 'hidden text-caption-1-medium text-brand-forest-ink/75 md:block'
                  : 'text-caption-1-medium text-brand-forest-ink/75'
              }
            >
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-title-2-semibold tracking-tight text-brand-forest-ink sm:text-display-4">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-caption-1-regular text-brand-forest-ink/80 sm:text-body-regular">
              {subtitle}
            </p>
          ) : null}
        </div>

        {rightSlot ? <div className="w-full max-w-md">{rightSlot}</div> : null}
      </div>
    </section>
  );
}
