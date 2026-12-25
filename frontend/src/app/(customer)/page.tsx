'use client';

import { useState } from 'react';
import {
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiDiamondLine,
  RiMapPinLine,
  RiSparklingLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { StatusDot } from '@/components/base/badges/status-dot';
import { Divider } from '@/components/base/divider/divider';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/base/segmented-control/segmented-control';
import { NavButton } from '@/components/ui/NavButton';
import { SectionHeading } from '@/components/ui/LuxuryPrimitives';

type CollectionKey = 'all' | 'anti-tarnish' | 'gold-plated';

const COLLECTION_OPTIONS: Array<{ id: CollectionKey; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'anti-tarnish', label: 'Anti-Tarnish' },
  { id: 'gold-plated', label: '18K Gold-Plated' },
];

export default function CustomerHomePage() {
  const [selectedCollection, setSelectedCollection] = useState<CollectionKey>('all');

  return (
    <div>
      {/* Editorial Asymmetric Hero */}
      <section className="border-b border-separator-border bg-brand-forest text-brand-forest-ink">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-black/15 px-3 py-1 text-caption-1-medium text-brand-gold">
              <StatusDot color="green" />
              <span>Private Studio &amp; Jewellery</span>
            </div>

            <h1 className="font-serif text-display-3 font-medium leading-[1.06] tracking-tight sm:text-display-1">
              Nails &amp; Everyday Gold
            </h1>

            <p className="max-w-md text-headline-regular text-brand-forest-ink/85">
              Appointment-only nail artistry, waterproof jewellery, and weekend pop-ups.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <NavButton
                href="/nail-studio"
                variant="secondary"
                size="medium"
                leadingIcon={RiCalendarCheckLine}
              >
                Book studio
              </NavButton>
              <NavButton
                href="/jewellery"
                variant="ghost"
                size="medium"
                trailingIcon={RiArrowRightLine}
                className="text-brand-forest-ink hover:bg-white/10 hover:text-brand-forest-ink"
              >
                Browse jewellery
              </NavButton>
            </div>
          </div>

          {/* Sculpted Visual Showcase Frame */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 text-text-primary shadow-lg sm:p-6">
              <div className="grid gap-4 sm:grid-cols-12">
                {/* Visual Botanical / Nail Motif Panel */}
                <div className="flex min-h-[240px] flex-col justify-between rounded-2xl bg-brand-forest p-5 text-brand-forest-ink sm:col-span-7">
                  <div className="flex items-center justify-between text-caption-1-medium text-brand-gold">
                    <span>Nail Studio</span>
                    <span>By appointment</span>
                  </div>

                  <div className="my-4 flex items-center justify-center">
                    <svg
                      viewBox="0 0 180 110"
                      className="h-24 w-40"
                      aria-label="Shyama botanical nail motif"
                    >
                      <ellipse
                        cx="62"
                        cy="56"
                        rx="20"
                        ry="36"
                        fill="currentColor"
                        opacity="0.12"
                        stroke="#C5A059"
                        strokeWidth="1.2"
                      />
                      <ellipse
                        cx="90"
                        cy="50"
                        rx="20"
                        ry="38"
                        fill="currentColor"
                        opacity="0.2"
                        stroke="#C5A059"
                        strokeWidth="1.2"
                      />
                      <ellipse
                        cx="118"
                        cy="58"
                        rx="20"
                        ry="34"
                        fill="currentColor"
                        opacity="0.12"
                        stroke="#C5A059"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M74 42 C82 32, 98 32, 106 42"
                        fill="none"
                        stroke="#C5A059"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>

                  <p className="font-serif text-title-2-medium">Private 1-on-1 Sessions</p>
                </div>

                {/* Right Compact Action Stack */}
                <div className="flex flex-col justify-between gap-4 sm:col-span-5">
                  <div className="flex flex-1 flex-col justify-between rounded-2xl border border-separator-border bg-background-secondary-default p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-caption-1-medium text-text-secondary">Collections</span>
                      <RiDiamondLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                    </div>
                    <div className="my-3 space-y-2">
                      <div className="rounded-xl border border-brand-gold bg-background-primary-default px-3 py-2 text-caption-1-medium text-text-primary">
                        Anti-Tarnish
                      </div>
                      <div className="rounded-xl border border-separator-border bg-background-primary-default px-3 py-2 text-caption-1-medium text-text-primary">
                        18K Gold-Plated
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
                      <RiWhatsappLine className="size-4" aria-hidden="true" />
                      WhatsApp concierge
                    </span>
                  </div>

                  <NavButton
                    href="/pop-ups"
                    variant="secondary"
                    size="medium"
                    trailingIcon={RiArrowRightLine}
                    className="w-full justify-between"
                  >
                    Weekend pop-ups
                  </NavButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Collections Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Explore"
            title="Curated for daily poise"
          />

          <SegmentedControl
            aria-label="Filter jewellery showcase"
            selectedKeys={[selectedCollection]}
            onSelectionChange={(keys) => {
              const first = keys.values().next().value;
              if (typeof first === 'string') {
                setSelectedCollection(first as CollectionKey);
              }
            }}
          >
            {COLLECTION_OPTIONS.map((opt) => (
              <SegmentedControlItem key={opt.id} id={opt.id}>
                {opt.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>

        <Divider className="my-7" />

        <div className="grid gap-6 md:grid-cols-3">
          <article className="flex flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <RiSparklingLine className="size-5 text-brand-gold-ink" aria-hidden="true" />
                <Chip variant="caption" color="soft">
                  By appointment
                </Chip>
              </div>
              <h3 className="font-serif text-title-1-medium text-text-primary">
                Private Nail Studio
              </h3>
              <p className="text-body-regular text-text-secondary">
                Custom nail art, extensions, and care.
              </p>
            </div>
            <div className="mt-6 border-t border-separator-border pt-4">
              <NavButton
                href="/nail-studio"
                variant="secondary"
                size="small"
                trailingIcon={RiArrowRightLine}
              >
                View services
              </NavButton>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <RiDiamondLine className="size-5 text-brand-gold-ink" aria-hidden="true" />
                <Chip variant="caption" color="lime">
                  {selectedCollection === 'all'
                    ? '2 editions'
                    : selectedCollection === 'anti-tarnish'
                      ? 'Anti-Tarnish'
                      : '18K Gold-Plated'}
                </Chip>
              </div>
              <h3 className="font-serif text-title-1-medium text-text-primary">
                Jewellery
              </h3>
              <p className="text-body-regular text-text-secondary">
                {selectedCollection === 'anti-tarnish'
                  ? 'Waterproof everyday pieces.'
                  : selectedCollection === 'gold-plated'
                    ? 'Refined 18K gold-plated silhouettes.'
                    : 'Anti-Tarnish and 18K Gold-Plated pieces.'}
              </p>
            </div>
            <div className="mt-6 border-t border-separator-border pt-4">
              <NavButton
                href="/jewellery"
                variant="primary"
                size="small"
                trailingIcon={RiArrowRightLine}
              >
                Browse catalogue
              </NavButton>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <RiMapPinLine className="size-5 text-brand-gold-ink" aria-hidden="true" />
                <Chip variant="caption" color="yellow">
                  Weekends
                </Chip>
              </div>
              <h3 className="font-serif text-title-1-medium text-text-primary">Pop-up Events</h3>
              <p className="text-body-regular text-text-secondary">
                Upcoming venues, dates, and directions.
              </p>
            </div>
            <div className="mt-6 border-t border-separator-border pt-4">
              <NavButton
                href="/pop-ups"
                variant="secondary"
                size="small"
                trailingIcon={RiArrowRightLine}
              >
                See schedule
              </NavButton>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
