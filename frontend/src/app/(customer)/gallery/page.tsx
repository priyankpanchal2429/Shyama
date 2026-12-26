'use client';

import { useEffect, useState } from 'react';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
import { GalleryGrid } from '@/components/customer/GalleryGrid';
import { SHYAMA_REFRESH_EVENT } from '@/components/pwa/PullToRefresh';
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
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const onRefresh = () => setRefreshTick((t) => t + 1);
    window.addEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
  }, []);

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
  }, [selectedCategory, refreshTick]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      <CustomerHeroHeader title="Gallery" />

      <div className="space-y-5 px-4 md:px-0">
        <div className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cx(
                  'h-11 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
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
                className="h-60 rounded-3xl border border-separator-border bg-background-secondary-default"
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
