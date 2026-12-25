'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  RiCalendarEventLine,
  RiMapPinLine,
  RiSearchLine,
  RiTimeLine,
} from '@remixicon/react';
import { StatusDot } from '@/components/base/badges/status-dot';
import { cx } from '@/utils/cx';

const EVENT_FILTERS = ['Upcoming & Live', 'Past Events'] as const;

export default function PopUpsPage() {
  const [filter, setFilter] = useState<(typeof EVENT_FILTERS)[number]>('Upcoming & Live');
  const [query, setQuery] = useState('');

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      {/* Curved Forest Green Header */}
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-7 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-caption-1-medium text-brand-forest-ink/75">Weekend Showcases</p>
            <h1 className="text-title-1-semibold tracking-tight text-brand-forest-ink sm:text-display-4">
              Pop-up Events
            </h1>
            <p className="text-body-regular text-brand-forest-ink/80">
              Venues, opening hours &amp; Google Maps directions
            </p>
          </div>

          <label className="flex h-11 w-full max-w-md items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink focus-within:bg-white/20">
            <RiSearchLine className="size-4 shrink-0 text-brand-forest-ink/80" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or venue"
              aria-label="Search pop-up events"
              className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="space-y-6 px-4 md:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {EVENT_FILTERS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={cx(
                    'h-9 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary',
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <span className="inline-flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
            <StatusDot color="green" />
            <span>Auto-sorted by event date</span>
          </span>
        </div>

        {/* Structured Pop-up Card Frame */}
        <div className="rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium text-text-primary">
                <RiCalendarEventLine className="size-3.5 text-brand-gold-ink" aria-hidden="true" />
                <span>{filter}</span>
              </span>

              <h2 className="text-title-2-semibold text-text-primary">
                {filter === 'Upcoming & Live'
                  ? 'Where & When We Open Next'
                  : 'Past Pop-up Showcases'}
              </h2>

              <div className="space-y-2 text-body-regular text-text-secondary">
                <p className="flex items-center gap-2">
                  <RiMapPinLine className="size-4 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                  <span>Venue name, street address &amp; Google Maps directions appear here.</span>
                </p>
                <p className="flex items-center gap-2">
                  <RiTimeLine className="size-4 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                  <span>Event dates and opening/closing hours appear here once published.</span>
                </p>
              </div>
            </div>

            <Link
              href="/jewellery"
              className="inline-flex h-10 items-center rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
            >
              Browse featured jewellery
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
