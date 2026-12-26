'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { RiArrowRightLine } from '@remixicon/react';
import { cx } from '@/utils/cx';

interface OfferSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  badgeTop?: string;
  badgeBottom?: string;
  ctaLabel: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
}

const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'jewellery-sale',
    eyebrow: 'Special Offer',
    title: 'Up to 20% Off',
    subtitle: 'On curated hoops & sets',
    badgeTop: '20%',
    badgeBottom: 'OFF',
    ctaLabel: 'Grab Now',
    href: '/jewellery',
    imageSrc: '/images/offers/jewellery-offer.jpg',
    imageAlt: '18K gold-plated hoop earrings and chain necklace on cream stone',
  },
  {
    id: 'studio-packages',
    eyebrow: 'Studio Special',
    title: 'Bespoke Nail Sets',
    subtitle: 'BIAB & gold foil artistry',
    badgeTop: 'IST',
    badgeBottom: 'SLOTS',
    ctaLabel: 'Book Studio',
    href: '/nail-studio',
    imageSrc: '/images/offers/nail-studio-offer.jpg',
    imageAlt: 'Private nail studio manicure serum and glazed nail swatches',
  },
  {
    id: 'popup-exclusives',
    eyebrow: 'Pop-up Showcase',
    title: 'Try Pieces Live',
    subtitle: 'Weekend stall editions',
    ctaLabel: 'See Events',
    href: '/pop-ups',
    imageSrc: '/images/offers/popup-offer.jpg',
    imageAlt: 'Deep forest green velvet display tray with gold bangles and rings',
  },
];

/**
 * Compact horizontal snap-scroll Special Offers slider matching the Warm Cream
 * & Sage Mist promo banner layout without loud gradients or hover drift.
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
    <section aria-label="Special offers" className="min-w-0 space-y-2.5">
      <div
        ref={trackRef}
        onScroll={syncActiveSlide}
        className="no-scrollbar flex flex-nowrap gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth"
      >
        {OFFER_SLIDES.map((slide, index) => (
          <Link
            key={slide.id}
            href={slide.href}
            className="group relative flex h-[144px] w-full shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] border border-separator-border bg-background-secondary-default p-4 shadow-xs transition-[border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-border-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:h-[156px] sm:p-5 md:w-[calc(50%-6px)]"
          >
            {/* Feathered Right-Side Editorial Photo */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[52%] overflow-hidden">
              <Image
                src={slide.imageSrc}
                alt={slide.imageAlt}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 52vw, 26vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-background-secondary-default via-background-secondary-default/40 to-transparent"
              />
            </div>

            {slide.badgeTop ? (
              <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex size-12 flex-col items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-brand-forest shadow-sm dark:text-brand-gold-soft">
                <span className="text-xs font-bold leading-none tabular-nums">
                  {slide.badgeTop}
                </span>
                {slide.badgeBottom ? (
                  <span className="mt-0.5 text-[9px] font-semibold tracking-wide">
                    {slide.badgeBottom}
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className="relative z-10 flex h-full w-[58%] flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-brand-gold-ink">{slide.eyebrow}</p>
                <h2 className="mt-0.5 text-title-3-semibold leading-tight text-text-primary">
                  {slide.title}
                </h2>
                <p className="mt-0.5 truncate text-xs text-text-secondary">{slide.subtitle}</p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-separator-border bg-background-primary-default py-1 pl-3 pr-1 text-xs font-semibold text-text-primary shadow-2xs">
                <span>{slide.ctaLabel}</span>
                <span className="flex size-5 items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink">
                  <RiArrowRightLine className="size-3" aria-hidden="true" />
                </span>
              </span>
            </div>
          </Link>
        ))}
      </div>

      {OFFER_SLIDES.length > 1 ? (
        <div
          className="flex items-center justify-center gap-1.5"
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
                  'h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                  active
                    ? 'w-5 bg-brand-forest'
                    : 'w-1.5 bg-separator-border-strong hover:bg-text-tertiary'
                )}
              />
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
