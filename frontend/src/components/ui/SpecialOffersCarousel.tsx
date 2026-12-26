'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiCalendarCheckLine,
  RiCompass3Line,
  RiMapPin2Line,
  RiPaletteLine,
  RiPriceTag3Line,
  RiSparkling2Line,
  RiStore2Line,
  RiVipDiamondLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { cx } from '@/utils/cx';

interface OfferSlide {
  id: string;
  badge: string;
  perkLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  tone: 'cream' | 'obsidian' | 'forest';
  BadgeIcon: typeof RiPriceTag3Line;
  EmblemIcon: typeof RiVipDiamondLine;
  PerkIcon: typeof RiWhatsappLine;
}

const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'jewellery-sale',
    badge: 'Jewellery Offer',
    perkLabel: 'WhatsApp concierge',
    title: 'Sale-Priced Jewellery Editions',
    description:
      'Curated markdowns on Anti-Tarnish and 18K Gold-Plated hoops, chains, and daily stacks.',
    ctaLabel: 'Browse sale collection',
    href: '/jewellery',
    imageSrc: '/images/offers/jewellery-offer.jpg',
    imageAlt: 'Minimalist 18K gold-plated hoop earrings and chain necklace on cream stone',
    tone: 'cream',
    BadgeIcon: RiPriceTag3Line,
    EmblemIcon: RiVipDiamondLine,
    PerkIcon: RiWhatsappLine,
  },
  {
    id: 'studio-packages',
    badge: 'Studio Special',
    perkLabel: 'By appointment',
    title: 'Featured Nail Studio Packages',
    description:
      'Bespoke studio sets, gel artistry, and seasonal manicure packages curated by our artists.',
    ctaLabel: 'Explore studio sets',
    href: '/nail-studio',
    imageSrc: '/images/offers/nail-studio-offer.jpg',
    imageAlt: 'Private nail studio manicure tools, serum dropper, and glazed nail swatches',
    tone: 'obsidian',
    BadgeIcon: RiSparkling2Line,
    EmblemIcon: RiPaletteLine,
    PerkIcon: RiCalendarCheckLine,
  },
  {
    id: 'popup-exclusives',
    badge: 'Pop-up Exclusive',
    perkLabel: 'In-person showcase',
    title: 'Weekend Stall Showcase',
    description:
      'Try limited pop-up editions in person and browse curated display pieces this weekend.',
    ctaLabel: 'See pop-up schedule',
    href: '/pop-ups',
    imageSrc: '/images/offers/popup-offer.jpg',
    imageAlt: 'Deep forest green velvet pop-up display tray with gold bangles and rings',
    tone: 'forest',
    BadgeIcon: RiStore2Line,
    EmblemIcon: RiMapPin2Line,
    PerkIcon: RiCompass3Line,
  },
];

/* Explicit contrast layers protect typography over photographic backgrounds in both Light & Dark themes. */
const TONE_STYLES: Record<
  OfferSlide['tone'],
  {
    card: string;
    scrim: string;
    badge: string;
    emblem: string;
    title: string;
    description: string;
    perk: string;
    footer: string;
    ctaCircle: string;
  }
> = {
  cream: {
    card: 'border border-brand-gold/55 bg-brand-cream shadow-xs hover:border-brand-gold',
    scrim:
      'bg-gradient-to-r from-brand-cream/95 via-brand-cream/80 to-brand-cream/15',
    badge: 'bg-white/95 text-brand-cream-ink shadow-2xs ring-1 ring-black/5',
    emblem: 'bg-white/90 text-brand-gold shadow-xs ring-1 ring-brand-gold/35 backdrop-blur-xs',
    title: 'text-brand-cream-ink',
    description: 'text-brand-cream-ink/80',
    perk: 'text-brand-cream-ink',
    footer: 'border-black/10 text-brand-cream-ink',
    ctaCircle: 'bg-brand-forest text-white',
  },
  obsidian: {
    card: 'border border-white/10 bg-brand-tile-dark shadow-md hover:border-brand-gold/45',
    scrim:
      'bg-gradient-to-r from-brand-tile-dark/95 via-brand-tile-dark/82 to-brand-tile-dark/20',
    badge: 'bg-white/15 text-brand-gold-soft backdrop-blur-xs ring-1 ring-white/15',
    emblem: 'bg-black/45 text-brand-gold-soft ring-1 ring-white/20 backdrop-blur-xs',
    title: 'text-white',
    description: 'text-white/80',
    perk: 'text-brand-gold-soft',
    footer: 'border-white/15 text-white',
    ctaCircle: 'bg-brand-forest text-white ring-1 ring-white/20',
  },
  forest: {
    card: 'border border-brand-gold/30 bg-brand-forest shadow-md hover:border-brand-gold/60',
    scrim:
      'bg-gradient-to-r from-brand-forest/95 via-brand-forest/82 to-brand-forest/20',
    badge: 'bg-white/15 text-brand-gold-soft backdrop-blur-xs ring-1 ring-white/15',
    emblem: 'bg-brand-forest/65 text-brand-gold-soft ring-1 ring-brand-gold/40 backdrop-blur-xs',
    title: 'text-white',
    description: 'text-white/85',
    perk: 'text-brand-gold-soft',
    footer: 'border-white/15 text-white',
    ctaCircle: 'bg-white text-brand-cream-ink',
  },
};

/**
 * Single-row horizontal snap-scroll slider for Special Offers.
 * Pairs editorial photography with crisp Remix icons and slide-by-slide controls.
 */
export function SpecialOffersCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveSlide = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    if (cards.length === 0) return;

    const currentScroll = track.scrollLeft;
    let closestIdx = 0;
    let smallestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, idx) => {
      const distance = Math.abs(card.offsetLeft - track.offsetLeft - currentScroll);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  }, []);

  useEffect(() => {
    syncActiveSlide();
  }, [syncActiveSlide]);

  const goToSlide = (targetIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(OFFER_SLIDES.length - 1, targetIndex));
    const card = track.children[clamped] as HTMLElement | undefined;
    if (!card) return;

    track.scrollTo({
      left: card.offsetLeft - track.offsetLeft,
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
  };

  return (
    <section aria-label="Special offers" className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-title-2-semibold text-text-primary">Special Offers</h2>
          <p className="text-caption-1-regular text-text-secondary">
            Slide through current jewellery, studio, and pop-up highlights
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous offer"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary transition-colors duration-150 hover:bg-background-secondary-default disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RiArrowLeftSLine className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1)}
            disabled={activeIndex === OFFER_SLIDES.length - 1}
            aria-label="Next offer"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary transition-colors duration-150 hover:bg-background-secondary-default disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RiArrowRightSLine className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal one-line track — never stacks vertically */}
      <div
        ref={trackRef}
        onScroll={syncActiveSlide}
        className="flex flex-nowrap gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 sm:gap-5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {OFFER_SLIDES.map((slide, index) => {
          const styles = TONE_STYLES[slide.tone];
          const BadgeIcon = slide.BadgeIcon;
          const EmblemIcon = slide.EmblemIcon;
          const PerkIcon = slide.PerkIcon;

          return (
            <Link
              key={slide.id}
              href={slide.href}
              className={cx(
                'group relative flex min-h-[250px] w-[86%] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl p-6 transition-colors duration-150 sm:min-h-[275px] sm:w-[68%] sm:p-8 md:w-[54%] lg:w-[46%]',
                styles.card,
              )}
            >
              {/* Background editorial photography */}
              <Image
                src={slide.imageSrc}
                alt={slide.imageAlt}
                fill
                priority={index === 0}
                sizes="(max-width: 640px) 86vw, (max-width: 1024px) 60vw, 46vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />

              {/* Directional scrim keeping text contrast sharp over photo */}
              <div
                aria-hidden="true"
                className={cx('pointer-events-none absolute inset-0', styles.scrim)}
              />

              {/* Top row: offer pill + signature circular icon */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-caption-1-semibold',
                    styles.badge,
                  )}
                >
                  <BadgeIcon className="size-4" aria-hidden="true" />
                  <span>{slide.badge}</span>
                </span>
                <span
                  className={cx(
                    'flex size-11 items-center justify-center rounded-full',
                    styles.emblem,
                  )}
                >
                  <EmblemIcon className="size-5" aria-hidden="true" />
                </span>
              </div>

              {/* Middle copy */}
              <div className="relative z-10 my-5 max-w-[78%] space-y-2">
                <h3
                  className={cx(
                    'text-title-1-semibold tracking-tight sm:text-display-4',
                    styles.title,
                  )}
                >
                  {slide.title}
                </h3>
                <p className={cx('text-body-regular leading-relaxed', styles.description)}>
                  {slide.description}
                </p>
              </div>

              {/* Bottom CTA + perk icon row */}
              <div
                className={cx(
                  'relative z-10 flex items-center justify-between gap-3 border-t pt-4',
                  styles.footer,
                )}
              >
                <span className="inline-flex items-center gap-2 text-body-medium">
                  <PerkIcon className={cx('size-4 shrink-0', styles.perk)} aria-hidden="true" />
                  <span>{slide.ctaLabel}</span>
                </span>
                <span
                  className={cx(
                    'flex size-9 shrink-0 items-center justify-center rounded-full transition-transform duration-150 group-hover:translate-x-0.5',
                    styles.ctaCircle,
                  )}
                >
                  <RiArrowRightLine className="size-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Slide indicators */}
      <div
        className="flex items-center justify-center gap-2 pt-0.5"
        role="tablist"
        aria-label="Offer slides"
      >
        {OFFER_SLIDES.map((slide, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Show offer ${index + 1}: ${slide.title}`}
              onClick={() => goToSlide(index)}
              className={cx(
                'h-2 cursor-pointer rounded-full transition-[width,background-color] duration-150',
                active ? 'w-6 bg-brand-forest' : 'w-2 bg-separator-border hover:bg-text-tertiary',
              )}
            />
          );
        })}
      </div>
    </section>
  );
}
