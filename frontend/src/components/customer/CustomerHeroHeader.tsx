'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { CustomerHeaderActions } from '@/components/customer/CustomerHeaderActions';
import { fetchCustomerSession } from '@/lib/public-api';
import type { PopUpEventDto, PublicBusinessSettingsDto } from '@shyama/shared';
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
  nextEvent?: PopUpEventDto | null;
  settings?: PublicBusinessSettingsDto | null;
}

function getTimeAwareGreeting(firstName?: string | null): string {
  const hour = new Date().getHours();
  const base = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return firstName ? `${base}, ${firstName}` : `${base}, welcome`;
}

/**
 * Unified Warm Cream editorial header across all Customer PWA pages:
 * - Home: time-aware greeting -> Shyama wordmark -> by Krishna Panchal + Bell & 3-dot Menu
 *   with generous 32px bottom cushion before the Hero card.
 * - Subpages: clean page title + Bell & 3-dot Menu + optional Warm Cream search bar.
 */
export function CustomerHeroHeader({
  title,
  isHome = false,
  search,
  nextEvent,
  settings,
}: CustomerHeroHeaderProps) {
  const [greeting, setGreeting] = useState('Good afternoon, welcome');

  useEffect(() => {
    if (!isHome) return;
    let active = true;
    setGreeting(getTimeAwareGreeting());
    void fetchCustomerSession().then((session) => {
      if (!active || !session?.fullName) return;
      const firstName = session.fullName.trim().split(/\s+/)[0];
      if (firstName) setGreeting(getTimeAwareGreeting(firstName));
    });
    return () => {
      active = false;
    };
  }, [isHome]);

  return (
    <section
      className={cx(
        'relative px-4 pt-[max(0.875rem,calc(env(safe-area-inset-top)+0.35rem))] text-text-primary sm:px-6 md:px-0 md:pt-1',
        isHome ? 'pb-8 md:pb-2' : search ? 'pb-4 md:pb-1' : 'pb-2 md:pb-1'
      )}
    >
      <div
        className={cx(
          'flex flex-col md:flex-row md:items-center md:justify-between md:gap-6',
          search ? 'gap-4' : 'gap-0'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          {isHome ? (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-medium text-text-secondary">{greeting}</p>
              <h1 className="mt-1 font-serif text-[28px] font-semibold leading-none tracking-[-0.015em] text-text-primary md:text-display-3-semibold">
                Shyama
              </h1>
              <p className="mt-1.5 text-xs font-medium text-brand-gold-ink">
                by Krishna Panchal
              </p>
            </div>
          ) : (
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-medium text-brand-gold-ink md:hidden">
                Shyama · by Krishna Panchal
              </p>
              <h1 className="mt-0.5 truncate font-serif text-[28px] font-semibold leading-tight text-text-primary sm:text-[32px] md:mt-0 md:text-display-4-semibold lg:text-display-3-semibold">
                {title}
              </h1>
            </div>
          )}

          <div className="pt-0.5 md:hidden">
            <CustomerHeaderActions nextEvent={nextEvent} settings={settings} />
          </div>
        </div>

        {search ? (
          <div className="flex w-full items-center gap-2.5 md:max-w-sm">
            <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-primary-default px-3.5 text-text-primary shadow-xs transition-[border-color,box-shadow] duration-150 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
              <RiSearchLine
                className="size-4 shrink-0 text-text-tertiary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
                placeholder={search.placeholder}
                aria-label={search.ariaLabel}
                className="w-full bg-transparent text-body-regular text-text-primary placeholder:text-text-tertiary focus:outline-none md:text-caption-1-regular"
              />
            </label>
            {search.trailingAction}
          </div>
        ) : null}
      </div>
    </section>
  );
}
