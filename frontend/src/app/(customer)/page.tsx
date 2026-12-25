'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiDiamondLine,
  RiEqualizerLine,
  RiHeartLine,
  RiMapPinLine,
  RiSearchLine,
  RiShoppingBag3Line,
  RiSparklingLine,
  RiTimeLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { StatusDot } from '@/components/base/badges/status-dot';
import { FlipCountdown } from '@/components/ui/FlipCountdown';
import { NavButton } from '@/components/ui/NavButton';
import { SpecialOffersCarousel } from '@/components/ui/SpecialOffersCarousel';
import { cx } from '@/utils/cx';

type CategoryPill = 'All' | 'Nail Studio' | 'Earrings' | 'Necklaces' | 'Bracelets' | 'Pop-ups';

const CATEGORY_PILLS: CategoryPill[] = [
  'All',
  'Nail Studio',
  'Earrings',
  'Necklaces',
  'Bracelets',
  'Pop-ups',
];

const SHOWCASE_CARDS = [
  {
    id: 'nail-studio',
    title: 'Private Nail Studio',
    subtitle: 'By appointment',
    meta: 'INR menu',
    category: 'Nail Studio' as const,
    href: '/nail-studio',
    Icon: RiSparklingLine,
    ctaIcon: RiCalendarCheckLine,
  },
  {
    id: 'anti-tarnish',
    title: 'Anti-Tarnish',
    subtitle: 'Waterproof collection',
    meta: 'Everyday wear',
    category: 'Earrings' as const,
    href: '/jewellery',
    Icon: RiDiamondLine,
    ctaIcon: RiWhatsappLine,
  },
  {
    id: 'gold-plated',
    title: '18K Gold-Plated',
    subtitle: 'Signature editions',
    meta: 'Curated pieces',
    category: 'Necklaces' as const,
    href: '/jewellery',
    Icon: RiDiamondLine,
    ctaIcon: RiShoppingBag3Line,
  },
  {
    id: 'pop-ups',
    title: 'Weekend Pop-ups',
    subtitle: 'Live stalls & venues',
    meta: 'Schedule',
    category: 'Pop-ups' as const,
    href: '/pop-ups',
    Icon: RiMapPinLine,
    ctaIcon: RiArrowRightLine,
  },
];

const PREVIEW_VARIANTS = ['Size 6', 'Size 7', 'Size 8', 'Adjustable'] as const;

export default function CustomerHomePage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryPill>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariant, setSelectedVariant] = useState<string>('Size 6');

  const visibleCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHOWCASE_CARDS.filter((card) => {
      const matchesCat =
        selectedCategory === 'All' ||
        card.category === selectedCategory ||
        (selectedCategory === 'Bracelets' && card.id === 'anti-tarnish');
      const matchesSearch =
        !q ||
        card.title.toLowerCase().includes(q) ||
        card.subtitle.toLowerCase().includes(q) ||
        card.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 pb-10 md:px-6 md:py-6 lg:px-8">
      {/* Curved Forest Green Header Banner */}
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-7 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-caption-1-medium text-brand-forest-ink/75">
              Shyama Nails &amp; Jewels
            </p>
            <h1 className="text-title-1-semibold tracking-tight text-brand-forest-ink sm:text-display-4">
              Discover Your Style
            </h1>
            <p className="text-body-regular text-brand-forest-ink/80">
              Private nail studio &amp; curated jewellery
            </p>
          </div>

          <div className="flex w-full max-w-md items-center gap-2.5">
            <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink backdrop-blur-xs focus-within:bg-white/20">
              <RiSearchLine className="size-4 shrink-0 text-brand-forest-ink/80" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services or jewellery"
                aria-label="Search services or jewellery"
                className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
              />
            </label>
            <Link
              href="/jewellery"
              aria-label="Open jewellery catalogue filters"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background-primary-default text-text-primary shadow-xs transition-colors duration-150 hover:bg-background-secondary-default"
            >
              <RiEqualizerLine className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="space-y-8 px-4 md:px-0">
        {/* Top Categories Pill Strip */}
        <section aria-label="Top categories" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-title-3-semibold text-text-primary">Top Categories</h2>
            <Link
              href="/jewellery"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              View all
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_PILLS.map((pill) => {
              const active = selectedCategory === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setSelectedCategory(pill)}
                  className={cx(
                    'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-primary-default text-text-secondary hover:border-border-button-hover hover:text-text-primary',
                  )}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </section>

        {/* Horizontal Slide-by-Slide Special Offers */}
        <SpecialOffersCarousel />

        {/* BIGGER Next Pop-up Store Section with Venue, Opening Time, Big Flip Countdown & Small Get Directions Button */}
        <section aria-label="Next pop-up store" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-title-2-semibold text-text-primary">Next Pop-up Store</h2>
              <p className="text-caption-1-regular text-text-secondary">
                Where and when our next weekend stall opens
              </p>
            </div>
            <Link
              href="/pop-ups"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              All events
            </Link>
          </div>

          <div className="grid items-center gap-8 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-sm sm:p-8 lg:grid-cols-12">
            {/* Left: Venue, Address, Opening Hours + Small Get Directions Button */}
            <div className="space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium text-text-primary">
                  <StatusDot color="green" />
                  <span>Upcoming Pop-up</span>
                </span>
                <span className="rounded-full border border-separator-border px-3 py-1 text-caption-1-regular text-text-secondary">
                  In-person showcase
                </span>
              </div>

              <div>
                <h3 className="text-title-1-semibold tracking-tight text-text-primary sm:text-display-4">
                  Weekend Jewellery Pop-up
                </h3>
                <p className="mt-1 text-body-regular text-text-secondary">
                  Try Anti-Tarnish &amp; 18K Gold-Plated pieces in person.
                </p>
              </div>

              <div className="grid gap-3 rounded-2xl bg-background-secondary-default p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <RiMapPinLine className="mt-0.5 size-5 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                  <div>
                    <p className="text-caption-1-semibold text-text-primary">Where (Venue)</p>
                    <p className="mt-0.5 text-caption-1-regular text-text-secondary">
                      Venue &amp; address sync when event is published.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <RiTimeLine className="mt-0.5 size-5 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                  <div>
                    <p className="text-caption-1-semibold text-text-primary">Opening Time</p>
                    <p className="mt-0.5 text-caption-1-regular text-text-secondary">
                      Weekend dates &amp; start–end hours (IST).
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <NavButton
                  href="/pop-ups"
                  variant="primary"
                  size="medium"
                  leadingIcon={RiCalendarEventLine}
                  className="rounded-full px-5"
                >
                  View event details
                </NavButton>
                <NavButton
                  href="/pop-ups"
                  variant="secondary"
                  size="small"
                  leadingIcon={RiMapPinLine}
                  className="rounded-full px-3.5"
                >
                  Get directions
                </NavButton>
              </div>
            </div>

            {/* Right: Big Flip Countdown */}
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-5 sm:p-6 lg:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  Opening Countdown
                </span>
                <span className="text-caption-1-regular text-text-tertiary">IST (Asia/Kolkata)</span>
              </div>
              <FlipCountdown />
            </div>
          </div>
        </section>

        {/* Main 2-Col Showcase + Right Detail Sheet */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="text-title-3-semibold text-text-primary">Explore Shyama</h2>
              <span className="text-caption-1-regular text-text-tertiary">
                {visibleCards.length} experiences
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
              {visibleCards.map((card) => {
                const Icon = card.Icon;
                const CtaIcon = card.ctaIcon;
                return (
                  <article
                    key={card.id}
                    className="group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs transition-colors duration-150 hover:border-border-button-hover sm:p-4"
                  >
                    <div className="relative flex h-36 items-center justify-center rounded-2xl bg-background-secondary-default sm:h-44">
                      <Link
                        href={card.href}
                        aria-label={`Save ${card.title}`}
                        className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-background-primary-default text-text-secondary shadow-2xs transition-colors duration-150 hover:text-text-primary"
                      >
                        <RiHeartLine className="size-4" aria-hidden="true" />
                      </Link>
                      <div className="flex size-14 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                        <Icon className="size-6" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <h3 className="truncate text-body-medium font-semibold text-text-primary sm:text-headline-semibold">
                          {card.title}
                        </h3>
                        <p className="truncate text-caption-1-regular text-text-tertiary">
                          {card.subtitle}
                        </p>
                        <p className="mt-1 text-caption-1-semibold text-text-primary">{card.meta}</p>
                      </div>

                      <Link
                        href={card.href}
                        aria-label={`Open ${card.title}`}
                        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-opacity duration-150 hover:opacity-90"
                      >
                        <CtaIcon className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  WhatsApp Concierge
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default text-text-secondary">
                  <RiHeartLine className="size-4" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4 flex h-36 items-center justify-center rounded-2xl bg-background-secondary-default">
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-2xs">
                    <RiDiamondLine className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-caption-1-regular text-text-secondary">
                    Anti-Tarnish &amp; 18K Gold-Plated
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <h3 className="text-title-3-semibold text-text-primary">
                    Jewellery &amp; Studio Booking
                  </h3>
                  <p className="mt-1 text-caption-1-regular text-text-secondary">
                    Select variants directly and enquire via WhatsApp, or book private studio slots.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-caption-1-semibold text-text-primary">Variant</p>
                  <div className="flex flex-wrap gap-2">
                    {PREVIEW_VARIANTS.map((variant) => {
                      const active = selectedVariant === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => setSelectedVariant(variant)}
                          className={cx(
                            'h-8 cursor-pointer rounded-full border px-3 text-caption-1-medium transition-colors duration-150',
                            active
                              ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                              : 'border-separator-border bg-background-secondary-default text-text-secondary hover:text-text-primary',
                          )}
                        >
                          {variant}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <NavButton
                    href="/jewellery"
                    variant="primary"
                    size="medium"
                    leadingIcon={RiWhatsappLine}
                    className="w-full rounded-full"
                  >
                    Jewellery
                  </NavButton>
                  <NavButton
                    href="/nail-studio"
                    variant="secondary"
                    size="medium"
                    leadingIcon={RiCalendarCheckLine}
                    className="w-full rounded-full"
                  >
                    Book studio
                  </NavButton>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
