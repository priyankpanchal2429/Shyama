'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  RiArrowLeftLine,
  RiDiamondLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { StockBadge } from '@/components/customer/StockBadge';
import { fetchProductBySlug, fetchPublicSettings } from '@/lib/public-api';
import {
  buildWhatsAppEnquiryUrl,
  formatCurrency,
  type PublicBusinessSettingsDto,
  type PublicProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? '';

  const [product, setProduct] = useState<PublicProductDto | null>(null);
  const [settings, setSettings] = useState<PublicBusinessSettingsDto | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([fetchProductBySlug(slug), fetchPublicSettings()]).then(
      ([loadedProduct, loadedSettings]) => {
        if (!active) return;
        setProduct(loadedProduct);
        setSettings(loadedSettings);
        if (loadedProduct?.variants[0]) {
          setSelectedVariantId(loadedProduct.variants[0].id);
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default" />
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
  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : `https://shyama-theta.vercel.app/jewellery/${product.slug}`;

  const whatsappUrl =
    activeVariant && settings?.whatsappNumber
      ? buildWhatsAppEnquiryUrl({
          whatsappNumber: settings.whatsappNumber,
          productName: product.name,
          sku: activeVariant.sku,
          variantLabel: activeVariant.label,
          priceInr: effectivePrice,
          productUrl: currentUrl,
        })
      : buildWhatsAppEnquiryUrl({
          whatsappNumber: '+910000000000',
          productName: product.name,
          sku: activeVariant?.sku ?? product.slug.toUpperCase(),
          variantLabel: activeVariant?.label ?? 'Standard',
          priceInr: effectivePrice,
          productUrl: currentUrl,
        });

  const specEntries = Object.entries(product.specifications);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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

        {/* Right Product Details & WhatsApp Enquiry */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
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
            <h1 className="text-title-1-semibold text-text-primary sm:text-display-4">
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
                        'h-9 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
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
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-forest px-6 text-body-medium text-brand-forest-ink shadow-xs transition-opacity hover:opacity-95 sm:w-auto"
            >
              <RiWhatsappLine className="size-5" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
            <p className="mt-2 text-caption-1-regular text-text-tertiary">
              Opens WhatsApp with the selected SKU, variant, and INR price prefilled.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
