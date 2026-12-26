'use client';

import { useEffect, useState } from 'react';
import { GalleryGrid } from '@/components/customer/GalleryGrid';
import { fetchGalleryItems } from '@/lib/public-api';
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryItemDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const CATEGORY_TABS: Array<'All' | GalleryCategory> = ['All', ...GALLERY_CATEGORIES];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [items, setItems] = useState<GalleryItemDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchGalleryItems({
      category: selectedCategory === 'All' ? undefined : selectedCategory,
      limit: 48,
    }).then((res) => {
      if (!active) return;
      setItems(res.items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-6 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-7">
        <p className="text-caption-1-medium text-brand-forest-ink/75">Editorial Archive</p>
        <h1 className="mt-1 text-title-1-semibold text-brand-forest-ink sm:text-display-4">
          Shyama Lookbook &amp; Gallery
        </h1>
        <p className="mt-1 text-body-regular text-brand-forest-ink/80">
          Curated highlights from the studio, jewellery collections, and pop-up showcases
        </p>
      </section>

      <div className="space-y-5 px-4 md:px-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cx(
                  'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                  active
                    ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                    : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default"
              />
            ))}
          </div>
        ) : (
          <GalleryGrid items={items} />
        )}
      </div>
    </div>
  );
}
