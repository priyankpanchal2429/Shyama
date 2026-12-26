'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  RiArrowLeftLine,
  RiDiamondLine,
  RiHeartFill,
  RiHeartLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { toast } from '@/components/base/toast/toast';
import { StockBadge } from '@/components/customer/StockBadge';
import {
  addWishlistItem,
  createWhatsAppEnquiry,
  fetchMyWishlist,
  removeWishlistItem,
} from '@/lib/customer-api';
import { fetchCustomerSession, fetchProductBySlug, fetchPublicSettings } from '@/lib/public-api';
import {
  buildWhatsAppEnquiryUrl,
  formatCurrency,
  type PublicBusinessSettingsDto,
  type PublicProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? '';

  const [product, setProduct] = useState<PublicProductDto | null>(null);
  const [settings, setSettings] = useState<PublicBusinessSettingsDto | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);
  const [enquiring, setEnquiring] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([
      fetchProductBySlug(slug),
      fetchPublicSettings(),
      fetchCustomerSession(),
    ]).then(async ([loadedProduct, loadedSettings, session]) => {
      if (!active) return;
      setProduct(loadedProduct);
      setSettings(loadedSettings);
      if (loadedProduct?.variants[0]) {
        setSelectedVariantId(loadedProduct.variants[0].id);
      }
      if (session && loadedProduct) {
        const wishRes = await fetchMyWishlist();
        if (active && wishRes.ok) {
          setWishlisted(wishRes.data.some((w) => w.productId === loadedProduct.id));
        }
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-[460px] rounded-3xl border border-separator-border bg-background-secondary-default" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-3xl border border-separator-border bg-background-primary-default p-8 shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-background-secondary-default text-brand-gold-ink">
            <RiDiamondLine className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-title-2-semibold text-text-primary">Product not found</h1>
          <p className="mt-1 text-body-regular text-text-secondary">
            This piece may have been archived or is not currently published.
          </p>
          <Link
            href="/jewellery"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
          >
            <RiArrowLeftLine className="size-4" aria-hidden="true" />
            <span>Back to catalogue</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const effectivePrice = activeVariant?.salePriceInr ?? activeVariant?.priceInr ?? 0;

  const handleWishlistToggle = async () => {
    const session = await fetchCustomerSession();
    if (!session) {
      router.push(`/account?next=${encodeURIComponent(`/jewellery/${product.slug}`)}`);
      return;
    }

    if (wishlisted) {
      const res = await removeWishlistItem(product.id);
      if (res.ok) {
        setWishlisted(false);
        toast.info('Removed from wishlist');
      }
    } else {
      const res = await addWishlistItem(product.id);
      if (res.ok) {
        setWishlisted(true);
        toast.success('Saved to wishlist');
      }
    }
  };

  const handleWhatsAppEnquiry = async () => {
    if (!activeVariant) return;
    setEnquiring(true);
    const currentUrl =
      typeof window !== 'undefined'
        ? window.location.href
        : `https://shyama-theta.vercel.app/jewellery/${product.slug}`;

    const recorded = await createWhatsAppEnquiry({
      productId: product.id,
      variantId: activeVariant.id,
      productUrl: currentUrl,
    });
    setEnquiring(false);

    const targetUrl = recorded.ok
      ? recorded.data.whatsappUrl
      : buildWhatsAppEnquiryUrl({
          whatsappNumber:
            settings?.whatsappNumber && !settings.whatsappNumber.endsWith('0000000000')
              ? settings.whatsappNumber
              : '+919712121627',
          productName: product.name,
          sku: activeVariant.sku,
          variantLabel: activeVariant.label,
          priceInr: effectivePrice,
          productUrl: currentUrl,
        });

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const specEntries = Object.entries(product.specifications);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 pb-28 pt-6 sm:px-6 md:pb-8 lg:px-8">
      <Link
        href="/jewellery"
        className="inline-flex items-center gap-1.5 text-caption-1-medium text-text-secondary hover:text-text-primary"
      >
        <RiArrowLeftLine className="size-4" aria-hidden="true" />
        <span>Back to Jewellery</span>
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="relative h-80 overflow-hidden rounded-3xl border border-separator-border bg-background-secondary-default sm:h-[460px]">
            {product.images[activeImageIndex] ? (
              <Image
                src={product.images[activeImageIndex]!}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                  <RiDiamondLine className="size-8" aria-hidden="true" />
                </span>
              </div>
            )}
          </div>

          {product.images.length > 1 ? (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={cx(
                    'relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 transition-colors',
                    idx === activeImageIndex ? 'border-brand-forest' : 'border-separator-border'
                  )}
                >
                  <Image src={img} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right Product Details, Wishlist & WhatsApp Enquiry */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium text-brand-gold-ink">
                  {product.collection}
                </span>
                {product.category ? (
                  <span className="rounded-full border border-separator-border px-3 py-1 text-caption-1-regular text-text-secondary">
                    {product.category.name}
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => void handleWishlistToggle()}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-separator-border px-3.5 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
              >
                {wishlisted ? (
                  <RiHeartFill className="size-4 text-text-error-primary" aria-hidden="true" />
                ) : (
                  <RiHeartLine className="size-4" aria-hidden="true" />
                )}
                <span>{wishlisted ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <h1 className="text-title-1-semibold text-text-primary sm:text-display-4-semibold">
              {product.name}
            </h1>
            {activeVariant ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-title-2-semibold text-text-primary tabular-nums">
                  {formatCurrency(effectivePrice)}
                </span>
                {activeVariant.salePriceInr !== undefined ? (
                  <span className="text-body-regular text-text-tertiary line-through tabular-nums">
                    {formatCurrency(activeVariant.priceInr)}
                  </span>
                ) : null}
                <StockBadge status={activeVariant.stockStatus} />
              </div>
            ) : null}
          </div>

          <p className="text-body-regular leading-relaxed text-text-secondary">
            {product.description}
          </p>

          {product.variants.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-caption-1-medium">
                <span className="text-text-primary">Select Variant</span>
                {activeVariant ? (
                  <span className="text-text-tertiary tabular-nums">SKU: {activeVariant.sku}</span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cx(
                        'h-11 cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                        selected
                          ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                          : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {specEntries.length > 0 ? (
            <div className="rounded-2xl border border-separator-border bg-background-secondary-default p-4">
              <h2 className="text-caption-1-semibold text-text-primary">Specifications</h2>
              <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {specEntries.map(([key, value]) => (
                  <div key={key} className="text-caption-1-regular">
                    <dt className="text-text-tertiary">{key}</dt>
                    <dd className="font-medium text-text-primary">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="pt-2">
            <button
              type="button"
              disabled={!activeVariant || enquiring}
              onClick={() => void handleWhatsAppEnquiry()}
              className="hidden h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-6 text-body-medium text-brand-forest-ink shadow-xs transition-colors duration-150 hover:brightness-110 active:brightness-95 disabled:opacity-60 md:inline-flex md:w-auto"
            >
              <RiWhatsappLine className="size-5" aria-hidden="true" />
              <span>{enquiring ? 'Preparing WhatsApp...' : 'Enquire on WhatsApp'}</span>
            </button>
            <p className="mt-2 text-caption-1-regular text-text-tertiary">
              Records your enquiry and opens WhatsApp with SKU, variant, and INR price prefilled
            </p>
          </div>
        </div>
      </div>

      {/* Thumb-Zone Mobile Sticky WhatsApp & Wishlist Action Bar */}
      <div
        className="fixed inset-x-3 z-40 rounded-2xl border border-separator-border bg-background-primary-default/95 p-2.5 shadow-lg backdrop-blur-md md:hidden"
        style={{ bottom: 'calc(5.25rem + var(--shyama-safe-bottom))' }}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleWishlistToggle()}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={cx(
              'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-secondary-default transition-colors duration-150 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
              wishlisted ? 'text-text-error-primary' : 'text-text-primary'
            )}
          >
            {wishlisted ? (
              <RiHeartFill className="size-5" aria-hidden="true" />
            ) : (
              <RiHeartLine className="size-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            disabled={!activeVariant || enquiring}
            onClick={() => void handleWhatsAppEnquiry()}
            className="flex h-11 flex-1 cursor-pointer items-center justify-between rounded-full bg-brand-forest px-4 text-caption-1-semibold text-brand-forest-ink transition-colors duration-150 active:brightness-95 disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-2">
              <RiWhatsappLine className="size-4.5" aria-hidden="true" />
              <span>{enquiring ? 'Preparing...' : 'Enquire on WhatsApp'}</span>
            </span>
            {activeVariant ? (
              <span className="border-l border-white/25 pl-2.5 tabular-nums">
                {formatCurrency(effectivePrice)}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );
}
