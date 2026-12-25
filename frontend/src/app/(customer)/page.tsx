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
  { id: 'all', label: 'Both collections' },
  { id: 'anti-tarnish', label: 'Anti-Tarnish' },
  { id: 'gold-plated', label: '18K Gold-Plated' },
];

export default function CustomerHomePage() {
  const [selectedCollection, setSelectedCollection] = useState<CollectionKey>('all');

  return (
    <div>
      {/* Editorial Asymmetric Split Hero */}
      <section className="border-b border-separator-border bg-brand-forest text-brand-forest-ink">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-black/15 px-3 py-1 text-caption-1-medium text-brand-gold">
              <StatusDot color="green" />
              <span>Private studio &amp; curated adornments</span>
            </div>

            <h1 className="font-serif text-display-3 font-medium leading-[1.06] tracking-tight sm:text-display-1">
              Quiet nail artistry and everyday gold, shaped by hand
            </h1>

            <p className="max-w-xl text-headline-regular leading-relaxed text-brand-forest-ink/85">
              Visit our appointment-only nail studio for bespoke gel sets, explore waterproof
              anti-tarnish and 18K gold-plated jewellery, or meet us at weekend pop-up showcases.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <NavButton
                href="/nail-studio"
                variant="secondary"
                size="medium"
                leadingIcon={RiCalendarCheckLine}
              >
                Explore Nail Studio
              </NavButton>
              <NavButton
                href="/jewellery"
                variant="ghost"
                size="medium"
                trailingIcon={RiArrowRightLine}
                className="text-brand-forest-ink hover:bg-white/10 hover:text-brand-forest-ink"
              >
                Discover Jewellery
              </NavButton>
            </div>
          </div>

          {/* Interactive BoardUI Studio & Boutique Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 text-text-primary shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border pb-4">
                <div>
                  <p className="text-caption-1-semibold text-brand-gold-ink">Private Nail Studio</p>
                  <p className="font-serif text-title-2-medium text-text-primary">
                    One-on-one studio appointments
                  </p>
                </div>
                <Chip variant="caption" color="lime">
                  By appointment
                </Chip>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col justify-between rounded-2xl border border-separator-border bg-background-secondary-default p-4">
                  <div className="flex items-center justify-between text-caption-1-medium text-text-secondary">
                    <span>Studio schedule</span>
                    <span className="tabular-nums">Asia/Kolkata</span>
                  </div>
                  <div className="my-4 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-brand-gold bg-background-primary-default px-3 py-2 text-caption-1-medium text-text-primary">
                      <span>Select nail service</span>
                      <RiSparklingLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-separator-border bg-background-primary-default px-3 py-2 text-caption-1-regular text-text-secondary">
                      <span>Pick verified slot</span>
                      <span className="tabular-nums">INR menu</span>
                    </div>
                  </div>
                  <p className="text-caption-2-regular text-text-tertiary">
                    No auto-confirmation — admin verifies availability before confirming.
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-separator-border bg-background-primary-default p-4">
                  <div className="space-y-1">
                    <p className="text-caption-1-semibold text-brand-gold-ink">WhatsApp Concierge</p>
                    <p className="font-serif text-title-3-medium text-text-primary">
                      Direct jewellery enquiries
                    </p>
                    <p className="text-caption-1-regular text-text-secondary">
                      Browse Anti-Tarnish &amp; 18K Gold-Plated variants with live stock status and
                      prefilled WhatsApp ordering.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-separator-border flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-caption-1-medium text-text-secondary">
                      <RiWhatsappLine className="size-4 text-foreground-icon-secondary" aria-hidden="true" />
                      No login needed
                    </span>
                    <NavButton href="/jewellery" variant="primary" size="small">
                      Browse
                    </NavButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Showcase Pillars */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="The Shyama Experience"
            title="Crafted across studio, jewellery, and pop-ups"
            subtitle="Browse every public collection without an account. Sign in with +91 OTP verification only when requesting a private nail appointment."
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

        <Divider className="my-8" />

        <div className="grid gap-6 md:grid-cols-3">
          <article className="flex flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <RiSparklingLine className="size-5 text-brand-gold-ink" aria-hidden="true" />
                <Chip variant="caption" color="soft">
                  Appointment only
                </Chip>
              </div>
              <h3 className="font-serif text-title-1-medium text-text-primary">
                Private Nail Studio
              </h3>
              <p className="text-body-regular text-text-secondary">
                Transparent INR pricing, exact service durations, curated nail art portfolio, and
                conflict-free studio slot booking.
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
                    ? '2 collections'
                    : selectedCollection === 'anti-tarnish'
                      ? 'Anti-Tarnish'
                      : '18K Gold-Plated'}
                </Chip>
              </div>
              <h3 className="font-serif text-title-1-medium text-text-primary">
                Jewellery Catalogue
              </h3>
              <p className="text-body-regular text-text-secondary">
                {selectedCollection === 'anti-tarnish'
                  ? 'Everyday waterproof Anti-Tarnish earrings, chains, rings, and bracelets.'
                  : selectedCollection === 'gold-plated'
                    ? 'Heirloom-inspired 18K Gold-Plated pieces with SKU & variant availability.'
                    : 'Anti-Tarnish and 18K Gold-Plated editions with variant-level stock visibility and WhatsApp concierge enquiries.'}
              </p>
            </div>
            <div className="mt-6 border-t border-separator-border pt-4">
              <NavButton
                href="/jewellery"
                variant="primary"
                size="small"
                trailingIcon={RiArrowRightLine}
              >
                Open catalogue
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
                Discover upcoming and live weekend jewellery stalls with venue addresses, timings,
                featured collections, and Google Maps directions.
              </p>
            </div>
            <div className="mt-6 border-t border-separator-border pt-4">
              <NavButton
                href="/pop-ups"
                variant="secondary"
                size="small"
                trailingIcon={RiArrowRightLine}
              >
                See pop-up schedule
              </NavButton>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
