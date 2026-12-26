'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  RiArrowUpDownLine,
  RiCheckLine,
  RiDiamondLine,
  RiExternalLinkLine,
  RiHeartFill,
  RiHeartLine,
  RiPercentLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { toast } from '@/components/base/toast/toast';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
import { ProductCard } from '@/components/customer/ProductCard';
import { StockBadge } from '@/components/customer/StockBadge';
import { SHYAMA_REFRESH_EVENT } from '@/components/pwa/PullToRefresh';
import {
  addWishlistItem,
  createWhatsAppEnquiry,
  fetchMyWishlist,
  removeWishlistItem,
} from '@/lib/customer-api';
import {
  fetchCategories,
  fetchCustomerSession,
  fetchProducts,
  fetchPublicSettings,
} from '@/lib/public-api';
import {
  buildWhatsAppEnquiryUrl,
  formatCurrency,
  JEWELLERY_COLLECTIONS,
  type CategoryDto,
  type JewelleryCollection,
  type PaginationMeta,
  type PublicBusinessSettingsDto,
  type PublicProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const COLLECTION_OPTIONS: Array<'All' | JewelleryCollection> = ['All', ...JEWELLERY_COLLECTIONS];

type SortMode = 'featured' | 'price-asc' | 'price-desc';

const SORT_LABELS: Record<SortMode, string> = {
  featured: 'Sort: Featured',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
};

function resolveCollectionParam(raw: string | null): 'All' | JewelleryCollection {
  if (raw && (JEWELLERY_COLLECTIONS as readonly string[]).includes(raw)) {
    return raw as JewelleryCollection;
  }
  return 'All';
}

function getEffectiveProductPrice(product: PublicProductDto): number {
  const first = product.variants[0];
  return first?.salePriceInr ?? first?.priceInr ?? 0;
}

function JewelleryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCollection = resolveCollectionParam(searchParams.get('collection'));
  const initialCategory = searchParams.get('category') || 'all';

  const [collection, setCollection] = useState<'All' | JewelleryCollection>(initialCollection);
  const [categorySlug, setCategorySlug] = useState<string>(initialCategory);
  const [saleOnly, setSaleOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [products, setProducts] = useState<PublicProductDto[]>([]);
  const [settings, setSettings] = useState<PublicBusinessSettingsDto | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  // Interactive Quick-View Drawer state
  const [quickViewProduct, setQuickViewProduct] = useState<PublicProductDto | null>(null);
  const [qvVariantId, setQvVariantId] = useState<string>('');
  const [qvImageIndex, setQvImageIndex] = useState(0);
  const [qvEnquiring, setQvEnquiring] = useState(false);

  // Keep filter aligned when arriving via deep links like /jewellery?collection=...
  useEffect(() => {
    setCollection(resolveCollectionParam(searchParams.get('collection')));
    const cat = searchParams.get('category');
    if (cat) setCategorySlug(cat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetchCategories(),
      fetchPublicSettings(),
      fetchCustomerSession(),
    ]).then(async ([catList, loadedSettings, session]) => {
      if (!active) return;
      setCategories(catList);
      setSettings(loadedSettings);
      if (session) {
        const wishRes = await fetchMyWishlist();
        if (active && wishRes.ok) {
          setWishlistIds(new Set(wishRes.data.map((w) => w.productId)));
        }
      }
    });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  useEffect(() => {
    const onRefresh = () => setRefreshTick((t) => t + 1);
    window.addEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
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
  }, [collection, categorySlug, saleOnly, query, page, refreshTick]);

  const visibleProducts = useMemo(() => {
    const filtered = inStockOnly
      ? products.filter((p) => p.variants.some((v) => v.inStock))
      : products;

    if (sortMode === 'price-asc') {
      return [...filtered].sort(
        (a, b) => getEffectiveProductPrice(a) - getEffectiveProductPrice(b)
      );
    }
    if (sortMode === 'price-desc') {
      return [...filtered].sort(
        (a, b) => getEffectiveProductPrice(b) - getEffectiveProductPrice(a)
      );
    }
    return filtered;
  }, [products, inStockOnly, sortMode]);

  const hasActiveFilters =
    collection !== 'All' ||
    categorySlug !== 'all' ||
    saleOnly ||
    inStockOnly ||
    query.trim().length > 0;

  const resetFilters = () => {
    setCollection('All');
    setCategorySlug('all');
    setSaleOnly(false);
    setInStockOnly(false);
    setSortMode('featured');
    setQuery('');
    setPage(1);
  };

  const handleOpenQuickView = (product: PublicProductDto) => {
    setQuickViewProduct(product);
    setQvVariantId(product.variants[0]?.id ?? '');
    setQvImageIndex(0);
  };

  const handleWishlistChange = (productId: string, saved: boolean) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(productId);
      else next.delete(productId);
      return next;
    });
  };

  const handleQvWishlistToggle = async () => {
    if (!quickViewProduct) return;
    const session = await fetchCustomerSession();
    if (!session) {
      setQuickViewProduct(null);
      toast.info('Sign in to save items to your wishlist');
      router.push(`/account?next=${encodeURIComponent(`/jewellery/${quickViewProduct.slug}`)}`);
      return;
    }

    const currentlySaved = wishlistIds.has(quickViewProduct.id);
    if (currentlySaved) {
      const res = await removeWishlistItem(quickViewProduct.id);
      if (res.ok) {
        handleWishlistChange(quickViewProduct.id, false);
        toast.info(`Removed ${quickViewProduct.name} from wishlist`);
      } else {
        toast.error(res.message);
      }
    } else {
      const res = await addWishlistItem(quickViewProduct.id);
      if (res.ok) {
        handleWishlistChange(quickViewProduct.id, true);
        toast.success(`Saved ${quickViewProduct.name} to wishlist`);
      } else {
        toast.error(res.message);
      }
    }
  };

  const handleQvWhatsApp = async () => {
    if (!quickViewProduct) return;
    const variant =
      quickViewProduct.variants.find((v) => v.id === qvVariantId) ?? quickViewProduct.variants[0];
    if (!variant) return;

    setQvEnquiring(true);
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://shyama-theta.vercel.app';
    const productUrl = `${origin}/jewellery/${quickViewProduct.slug}`;

    const recorded = await createWhatsAppEnquiry({
      productId: quickViewProduct.id,
      variantId: variant.id,
      productUrl,
    });
    setQvEnquiring(false);

    const priceInr = variant.salePriceInr ?? variant.priceInr;
    const targetUrl = recorded.ok
      ? recorded.data.whatsappUrl
      : buildWhatsAppEnquiryUrl({
          whatsappNumber:
            settings?.whatsappNumber && !settings.whatsappNumber.endsWith('0000000000')
              ? settings.whatsappNumber
              : '+919712121627',
          productName: quickViewProduct.name,
          sku: variant.sku,
          variantLabel: variant.label,
          priceInr,
          productUrl,
        });

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === 'featured' ? 'price-asc' : prev === 'price-asc' ? 'price-desc' : 'featured'
    );
  };

  const activeQvVariant = quickViewProduct
    ? (quickViewProduct.variants.find((v) => v.id === qvVariantId) ??
      quickViewProduct.variants[0])
    : undefined;
  const activeQvPrice = activeQvVariant?.salePriceInr ?? activeQvVariant?.priceInr ?? 0;
  const qvSaved = quickViewProduct ? wishlistIds.has(quickViewProduct.id) : false;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      <CustomerHeroHeader
        title="Jewellery"
        search={{
          value: query,
          onChange: (value) => {
            setQuery(value);
            setPage(1);
          },
          placeholder: 'Search rings, hoops, SKUs',
          ariaLabel: 'Search jewellery catalogue',
        }}
      />

      <div className="space-y-6 px-4 md:px-0">
        {/* Interactive Collection Switcher + Category Strip */}
        <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-separator-border bg-background-secondary-default p-1 md:w-auto">
            {COLLECTION_OPTIONS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => {
                  setCollection(col);
                  setPage(1);
                }}
                className={cx(
                  'h-9 cursor-pointer rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                  collection === col
                    ? 'bg-background-primary-default text-text-primary shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                {col === 'All'
                  ? 'All'
                  : col === 'Anti-Tarnish Jewellery'
                    ? 'Anti-Tarnish'
                    : '18K Gold'}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setCategorySlug('all');
                setPage(1);
              }}
              className={cx(
                'h-10 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                categorySlug === 'all'
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              All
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
                  'h-10 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                  categorySlug === cat.slug
                    ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                    : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Utility Row: Sale / In Stock / Sort / Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto">
            <button
              type="button"
              aria-pressed={saleOnly}
              onClick={() => {
                setSaleOnly((prev) => !prev);
                setPage(1);
              }}
              className={cx(
                'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-caption-1-medium transition-colors duration-150',
                saleOnly
                  ? 'border-brand-gold bg-brand-gold/15 text-brand-gold-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              <RiPercentLine className="size-3.5" aria-hidden="true" />
              <span>Sale</span>
            </button>

            <button
              type="button"
              aria-pressed={inStockOnly}
              onClick={() => setInStockOnly((prev) => !prev)}
              className={cx(
                'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-caption-1-medium transition-colors duration-150',
                inStockOnly
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              {inStockOnly ? <RiCheckLine className="size-3.5" aria-hidden="true" /> : null}
              <span>In stock</span>
            </button>

            <button
              type="button"
              onClick={cycleSort}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-3.5 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default"
            >
              <RiArrowUpDownLine className="size-3.5 text-text-tertiary" aria-hidden="true" />
              <span>{SORT_LABELS[sortMode]}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-caption-1-regular text-text-secondary tabular-nums">
            <span>
              {visibleProducts.length} {visibleProducts.length === 1 ? 'piece' : 'pieces'}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer font-medium text-brand-gold-ink hover:underline"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Product Results Grid or Empty State */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 rounded-3xl border border-separator-border bg-background-secondary-default"
              />
            ))}
          </div>
        ) : visibleProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {visibleProducts.map((product, idx) => (
                <ProductCard
                  key={`${product.id}-${refreshTick}`}
                  product={product}
                  staggerIndex={idx}
                  isWishlisted={wishlistIds.has(product.id)}
                  onWishlistChange={handleWishlistChange}
                  onQuickView={handleOpenQuickView}
                />
              ))}
            </div>

            {meta.totalPages > 1 ? (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-10 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="h-10 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:cursor-not-allowed disabled:opacity-40"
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
              Try resetting filters or explore the full Anti-Tarnish &amp; 18K Gold editions
            </p>
            <div className="mt-5 flex justify-center gap-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-brand-forest px-5 text-caption-1-semibold text-brand-forest-ink"
                >
                  Reset filters
                </button>
              ) : (
                <Link
                  href="/nail-studio"
                  className="inline-flex h-10 items-center rounded-full bg-brand-forest px-5 text-caption-1-semibold text-brand-forest-ink"
                >
                  Open Nail Studio
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Jewellery Quick-View Drawer */}
      <Drawer
        placement="bottom"
        isOpen={Boolean(quickViewProduct)}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
        aria-label="Jewellery quick view"
      >
        {({ close }) =>
          quickViewProduct ? (
            <>
              <DrawerHeader
                title={quickViewProduct.name}
                description={quickViewProduct.collection}
              />
              <DrawerBody className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl border border-separator-border bg-background-secondary-default sm:size-28">
                    {quickViewProduct.images[qvImageIndex] ? (
                      <Image
                        src={quickViewProduct.images[qvImageIndex]!}
                        alt={quickViewProduct.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <RiDiamondLine className="size-7 text-brand-gold-ink" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    {activeQvVariant ? (
                      <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
                        <span className="text-title-1-semibold text-text-primary">
                          {formatCurrency(activeQvPrice)}
                        </span>
                        {activeQvVariant.salePriceInr !== undefined ? (
                          <span className="text-caption-1-regular text-text-tertiary line-through">
                            {formatCurrency(activeQvVariant.priceInr)}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    {activeQvVariant ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <StockBadge status={activeQvVariant.stockStatus} />
                        <span className="font-mono text-xs text-text-tertiary tabular-nums">
                          {activeQvVariant.sku}
                        </span>
                      </div>
                    ) : null}
                    <Link
                      href={`/jewellery/${quickViewProduct.slug}`}
                      onClick={close}
                      className="inline-flex items-center gap-1 text-caption-1-medium text-brand-gold-ink hover:underline"
                    >
                      <span>Full details</span>
                      <RiExternalLinkLine className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {quickViewProduct.images.length > 1 ? (
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                    {quickViewProduct.images.map((img, idx) => (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setQvImageIndex(idx)}
                        className={cx(
                          'relative size-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-colors',
                          idx === qvImageIndex ? 'border-brand-forest' : 'border-separator-border'
                        )}
                      >
                        <Image
                          src={img}
                          alt={`${quickViewProduct.name} angle ${idx + 1}`}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                <p className="text-caption-1-regular leading-relaxed text-text-secondary">
                  {quickViewProduct.description}
                </p>

                {quickViewProduct.variants.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-caption-1-semibold text-text-primary">Select Variant</p>
                    <div className="flex flex-wrap gap-2">
                      {quickViewProduct.variants.map((variant) => {
                        const selected = variant.id === activeQvVariant?.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setQvVariantId(variant.id)}
                            className={cx(
                              'h-10 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                              selected
                                ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                                : 'border-separator-border bg-background-secondary-default text-text-primary hover:bg-background-primary-default'
                            )}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {Object.keys(quickViewProduct.specifications).length > 0 ? (
                  <dl className="grid grid-cols-2 gap-2.5 rounded-2xl border border-separator-border bg-background-secondary-default p-3.5">
                    {Object.entries(quickViewProduct.specifications).map(([key, val]) => (
                      <div key={key} className="text-caption-1-regular">
                        <dt className="text-text-tertiary">{key}</dt>
                        <dd className="font-medium text-text-primary">{val}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </DrawerBody>
              <DrawerFooter className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleQvWishlistToggle()}
                  aria-label={qvSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={cx(
                    'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-secondary-default transition-colors duration-150 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                    qvSaved ? 'text-text-error-primary' : 'text-text-primary'
                  )}
                >
                  {qvSaved ? (
                    <RiHeartFill className="size-5" aria-hidden="true" />
                  ) : (
                    <RiHeartLine className="size-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={!activeQvVariant || qvEnquiring}
                  onClick={() => void handleQvWhatsApp()}
                  className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-caption-1-semibold text-brand-forest-ink transition-colors duration-150 hover:brightness-110 active:brightness-95 disabled:opacity-60"
                >
                  <RiWhatsappLine className="size-4.5" aria-hidden="true" />
                  <span>{qvEnquiring ? 'Preparing...' : 'Enquire on WhatsApp'}</span>
                </button>
              </DrawerFooter>
            </>
          ) : null
        }
      </Drawer>
    </div>
  );
}

export default function JewelleryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-80 rounded-3xl bg-background-secondary-default" />
        </div>
      }
    >
      <JewelleryContent />
    </Suspense>
  );
}
