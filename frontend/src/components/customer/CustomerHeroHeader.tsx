'use client';

import type { ReactNode } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { cx } from '@/utils/cx';

interface CustomerHeroSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  trailingAction?: ReactNode;
}

interface CustomerHeroHeaderProps {
  title: string;
  isHome?: boolean;
  search?: CustomerHeroSearchProps;
}

/**
 * Compact header across Customer pages:
 * - Mobile: sleek Deep Forest Green top bar with wordmark/page title, icon theme button, and optional search.
 * - Desktop: quiet editorial title + search row (avoids repeating a dark green block under the navbar).
 */
export function CustomerHeroHeader({ title, isHome = false, search }: CustomerHeroHeaderProps) {
  return (
    <section
      className={cx(
        'relative rounded-b-[24px] bg-brand-forest px-4 pt-[max(0.875rem,calc(env(safe-area-inset-top)+0.25rem))] text-brand-forest-ink shadow-xs sm:px-6',
        search ? 'pb-4' : 'pb-3.5',
        'md:rounded-none md:bg-transparent md:px-0 md:pb-1 md:pt-1 md:text-text-primary md:shadow-none'
      )}
    >
      <div
        className={cx(
          'flex flex-col md:flex-row md:items-center md:justify-between md:gap-6',
          search ? 'gap-3' : 'gap-0'
        )}
      >
        <div className="flex items-center justify-between gap-3">
          {isHome ? (
            <>
              <div className="md:hidden">
                <BrandLogo surface="dark" size="hero" priority />
              </div>
              <h1 className="hidden font-serif text-display-4-semibold tracking-tight text-text-primary md:block lg:text-display-3-semibold">
                {title}
              </h1>
            </>
          ) : (
            <h1 className="truncate font-serif text-[28px] font-semibold leading-tight tracking-tight text-brand-forest-ink sm:text-[32px] md:text-display-4-semibold md:text-text-primary lg:text-display-3-semibold">
              {title}
            </h1>
          )}

          <div className="md:hidden">
            <ThemeToggle appearance="icon-on-dark" />
          </div>
        </div>

        {search ? (
          <div className="flex w-full items-center gap-2 md:max-w-sm">
            <label className="flex h-10 flex-1 items-center gap-2.5 rounded-xl bg-white/14 px-3 text-white transition-colors duration-150 focus-within:bg-white/20 md:rounded-full md:border md:border-separator-border md:bg-background-secondary-default md:px-3.5 md:text-text-primary md:focus-within:bg-background-primary-default">
              <RiSearchLine
                className="size-4 shrink-0 text-white/75 md:text-text-tertiary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
                placeholder={search.placeholder}
                aria-label={search.ariaLabel}
                className="w-full bg-transparent text-body-regular text-white placeholder:text-white/70 focus:outline-none md:text-caption-1-regular md:text-text-primary md:placeholder:text-text-tertiary"
              />
            </label>
            {search.trailingAction}
          </div>
        ) : null}
      </div>
    </section>
  );
}
