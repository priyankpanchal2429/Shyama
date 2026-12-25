'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  RiDiamondLine,
  RiHeartLine,
  RiSearchLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { cx } from '@/utils/cx';

const COLLECTIONS = ['All', 'Anti-Tarnish', '18K Gold-Plated'] as const;
const CATEGORIES = ['All', 'Earrings', 'Necklaces', 'Bracelets', 'Rings', 'Jewellery Sets'] as const;

export default function JewelleryPage() {
  const [collection, setCollection] = useState<string>('All');
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      {/* Curved Forest Header */}
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-6 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-caption-1-medium text-brand-forest-ink/75">Collections</p>
            <h1 className="text-title-1-semibold text-brand-forest-ink sm:text-display-4">
              Jewellery Catalogue
            </h1>
          </div>

          <label className="flex h-11 w-full max-w-md items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink">
            <RiSearchLine className="size-4 shrink-0 text-brand-forest-ink/80" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rings, earrings, SKUs"
              aria-label="Search jewellery catalogue"
              className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="space-y-5 px-4 md:px-0">
        {/* Collection & Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cx(
                  'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                  category === cat
                    ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                    : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary',
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-separator-border bg-background-secondary-default p-1">
            {COLLECTIONS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setCollection(col)}
                className={cx(
                  'h-7 cursor-pointer rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                  collection === col
                    ? 'bg-background-primary-default text-text-primary shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {col}
              </button>
            ))}
          </div>
        </div>

        {/* Empty Live Catalogue Frame */}
        <div className="rounded-3xl border border-separator-border bg-background-primary-default p-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-background-secondary-default text-brand-gold-ink">
            <RiDiamondLine className="size-6" aria-hidden="true" />
          </div>
          <p className="text-body-medium text-text-primary">
            {collection} · {category}
          </p>
          <p className="mt-1 text-caption-1-regular text-text-secondary">
            Live jewellery pieces, variant chips, and WhatsApp enquiries appear here once connected.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
            >
              <RiHeartLine className="size-4" aria-hidden="true" />
              Back home
            </Link>
            <Link
              href="/nail-studio"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-forest px-4 text-caption-1-medium text-brand-forest-ink"
            >
              <RiWhatsappLine className="size-4" aria-hidden="true" />
              Nail Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
