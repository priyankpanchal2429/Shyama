'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  RiDiamondLine,
  RiHeartLine,
  RiPercentLine,
  RiSearchLine,
  RiSparklingLine,
} from '@remixicon/react';
import { ProductCard } from '@/components/customer/ProductCard';
import { fetchCategories, fetchProducts } from '@/lib/public-api';
import {
  JEWELLERY_COLLECTIONS,
  type CategoryDto,
  type JewelleryCollection,
  type PaginationMeta,
  type PublicProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const COLLECTION_OPTIONS: Array<'All' | JewelleryCollection> = ['All', ...JEWELLERY_COLLECTIONS];

export default function JewelleryPage() {
  const [collection, setCollection] = useState<'All' | JewelleryCollection>('All');
  const [categorySlug, setCategorySlug] = useState<string>('all');
  const [saleOnly, setSaleOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [products, setProducts] = useState<PublicProductDto[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchCategories().then((list) => {
      if (active) setCategories(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void fetchProducts({
        page,
        limit: 12,
        collection: collection === 'All' ? undefined : collection,
        categorySlug: categorySlug === 'all' ? undefined : categorySlug,
        saleOnly,
        search: query,
      }).then((res) => {
        if (!active) return;
        setProducts(res.items);
        setMeta(res.meta);
        setLoading(false);
      });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [collection, categorySlug, saleOnly, query, page]);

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
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search rings, earrings, SKUs"
              aria-label="Search jewellery catalogue"
              className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="space-y-5 px-4 md:px-0">
        {/* Category Pills & Collection Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setCategorySlug('all');
                setPage(1);
              }}
              className={cx(
                'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                categorySlug === 'all'
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategorySlug(cat.slug);
                  setPage(1);
                }}
                className={cx(
                  'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                  categorySlug === cat.slug
                    ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                    : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSaleOnly((prev) => !prev);
                setPage(1);
              }}
              className={cx(
                'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-caption-1-medium transition-colors duration-150',
                saleOnly
                  ? 'border-brand-gold bg-brand-gold/15 text-brand-gold-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              <RiPercentLine className="size-3.5" aria-hidden="true" />
              <span>Sale Offers</span>
            </button>

            <div className="flex items-center gap-1 rounded-full border border-separator-border bg-background-secondary-default p-1">
              {COLLECTION_OPTIONS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    setCollection(col);
                    setPage(1);
                  }}
                  className={cx(
                    'h-7 cursor-pointer rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                    collection === col
                      ? 'bg-background-primary-default text-text-primary shadow-2xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {col === 'All'
                    ? 'All'
                    : col === 'Anti-Tarnish Jewellery'
                      ? 'Anti-Tarnish'
                      : '18K Gold-Plated'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Results Grid or Empty State */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {meta.totalPages > 1 ? (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-caption-1-regular text-text-secondary tabular-nums">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="rounded-3xl border border-separator-border bg-background-primary-default p-8 text-center shadow-xs">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-background-secondary-default text-brand-gold-ink">
              <RiDiamondLine className="size-6" aria-hidden="true" />
            </div>
            <p className="text-body-medium text-text-primary">No matching jewellery pieces found</p>
            <p className="mt-1 text-caption-1-regular text-text-secondary">
              Published Anti-Tarnish &amp; 18K Gold-Plated pieces appear here as soon as added in
              the Admin dashboard.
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
                <RiSparklingLine className="size-4" aria-hidden="true" />
                Nail Studio
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
