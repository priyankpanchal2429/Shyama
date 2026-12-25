'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  RiCalendarCheckLine,
  RiEqualizerLine,
  RiGalleryLine,
  RiHeartLine,
  RiSearchLine,
  RiSparklingLine,
  RiTimeLine,
} from '@remixicon/react';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

const SERVICE_CATEGORIES = [
  'All',
  'Gel Extensions',
  'Nail Art',
  'Builder Overlay',
  'Manicure & Care',
  'Portfolio',
] as const;

const SAMPLE_SLOTS = ['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM'] as const;

export default function NailStudioPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<string>(SAMPLE_SLOTS[0]);

  const showPortfolioOnly = selectedCategory === 'Portfolio';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      {/* Curved Forest Green Header */}
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-7 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-caption-1-medium text-brand-forest-ink/75">By appointment only</p>
            <h1 className="text-title-1-semibold tracking-tight text-brand-forest-ink sm:text-display-4">
              Private Nail Studio
            </h1>
            <p className="text-body-regular text-brand-forest-ink/80">
              One-on-one artistry, bespoke sets &amp; nail care
            </p>
          </div>

          <div className="flex w-full max-w-md items-center gap-2.5">
            <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink focus-within:bg-white/20">
              <RiSearchLine className="size-4 shrink-0 text-brand-forest-ink/80" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nail services or art"
                aria-label="Search nail services or art"
                className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              aria-label="Reset service filters"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-background-primary-default text-text-primary shadow-xs transition-colors duration-150 hover:bg-background-secondary-default"
            >
              <RiEqualizerLine className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <div className="space-y-6 px-4 md:px-0">
        {/* Service Categories Strip */}
        <section aria-label="Service categories" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-title-3-semibold text-text-primary">Studio Menu</h2>
            <span className="text-caption-1-regular text-text-tertiary">INR pricing</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {SERVICE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cx(
                    'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-primary-default text-text-secondary hover:border-border-button-hover hover:text-text-primary',
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* Two-Column Studio Menu + Booking Sheet */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Services / Portfolio Empty-State Grid (ready for live API feed) */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
              <article className="flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs sm:p-4">
                <div className="relative flex h-36 items-center justify-center rounded-2xl bg-background-secondary-default sm:h-44">
                  <span className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-background-primary-default text-text-secondary shadow-2xs">
                    <RiHeartLine className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex size-14 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                    <RiSparklingLine className="size-6" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <h3 className="truncate text-body-medium font-semibold text-text-primary">
                      {showPortfolioOnly ? 'Nail Art Lookbook' : `${selectedCategory} Menu`}
                    </h3>
                    <p className="truncate text-caption-1-regular text-text-tertiary">
                      {searchQuery.trim() ? `Filter: ${searchQuery.trim()}` : 'Live services & INR rates'}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-caption-1-semibold text-text-primary">
                      <RiTimeLine className="size-3.5 text-text-secondary" aria-hidden="true" />
                      <span>Duration per set</span>
                    </p>
                  </div>

                  <Link
                    href="/account"
                    aria-label="Request appointment"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-opacity duration-150 hover:opacity-90"
                  >
                    <RiCalendarCheckLine className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs sm:p-4">
                <div className="relative flex h-36 items-center justify-center rounded-2xl bg-background-secondary-default sm:h-44">
                  <span className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-background-primary-default text-text-secondary shadow-2xs">
                    <RiGalleryLine className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex size-14 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                    <RiGalleryLine className="size-6" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <h3 className="truncate text-body-medium font-semibold text-text-primary">
                      Studio Portfolio
                    </h3>
                    <p className="truncate text-caption-1-regular text-text-tertiary">
                      Curated client sets
                    </p>
                    <p className="mt-1 text-caption-1-semibold text-text-primary">Gallery ready</p>
                  </div>

                  <Link
                    href="/account"
                    aria-label="Book from portfolio"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-opacity duration-150 hover:opacity-90"
                  >
                    <RiCalendarCheckLine className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>

            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-6 text-center">
              <p className="text-body-medium text-text-primary">Studio services &amp; portfolio</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">
                Published nail services, INR pricing, durations, and studio photography load here once
                connected.
              </p>
            </div>
          </div>

          {/* Right Appointment Request Detail Sheet */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  Appointment Request
                </span>
                <span className="rounded-full bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-secondary">
                  IST
                </span>
              </div>

              <div className="mt-4 space-y-1">
                <h2 className="text-title-3-semibold text-text-primary">Book Your Session</h2>
                <p className="text-caption-1-regular text-text-secondary">
                  Select a service, date, and available slot. Appointments stay pending until studio
                  approval.
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="text-caption-1-semibold text-text-primary">Preferred time slot</p>
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_SLOTS.map((slot) => {
                    const active = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={cx(
                          'h-9 cursor-pointer rounded-full border text-caption-1-medium tabular-nums transition-colors duration-150',
                          active
                            ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                            : 'border-separator-border bg-background-secondary-default text-text-secondary hover:text-text-primary',
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 border-t border-separator-border pt-4">
                <NavButton
                  href="/account"
                  variant="primary"
                  size="medium"
                  leadingIcon={RiCalendarCheckLine}
                  className="w-full rounded-full"
                >
                  Book Appointment
                </NavButton>
                <p className="mt-2.5 text-center text-caption-1-regular text-text-tertiary">
                  Sign in with your phone number to submit request
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
