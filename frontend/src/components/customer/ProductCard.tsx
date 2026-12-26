import Image from 'next/image';
import Link from 'next/link';
import { RiArrowRightLine, RiDiamondLine, RiHeartLine } from '@remixicon/react';
import { formatCurrency, type PublicProductDto } from '@shyama/shared';
import { StockBadge } from './StockBadge';

export function ProductCard({ product }: { product: PublicProductDto }) {
  const primaryVariant = product.variants[0];
  const anyInStock = product.variants.some((v) => v.inStock);
  const anyLowStock = product.variants.some((v) => v.stockStatus === 'low_stock');
  const overallStatus = anyInStock
    ? anyLowStock && product.variants.every((v) => v.stockStatus !== 'in_stock')
      ? 'low_stock'
      : 'in_stock'
    : 'out_of_stock';

  const displayPrice = primaryVariant?.salePriceInr ?? primaryVariant?.priceInr;
  const originalPrice =
    primaryVariant?.salePriceInr !== undefined ? primaryVariant.priceInr : undefined;

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs transition-colors duration-150 hover:border-border-button-hover sm:p-4">
      <Link
        href={`/jewellery/${product.slug}`}
        className="relative block h-44 overflow-hidden rounded-2xl bg-background-secondary-default sm:h-52"
      >
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
              <RiDiamondLine className="size-6" aria-hidden="true" />
            </span>
          </div>
        )}

        <span
          aria-hidden="true"
          className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-background-primary-default/90 text-text-secondary shadow-2xs"
        >
          <RiHeartLine className="size-4" />
        </span>

        {primaryVariant?.salePriceInr !== undefined ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-forest px-2.5 py-0.5 text-[11px] font-semibold text-brand-forest-ink">
            Sale
          </span>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-3 px-1">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-caption-2-medium text-brand-gold-ink">
              {product.category?.name ?? product.collection}
            </span>
            <StockBadge status={overallStatus} />
          </div>

          <Link href={`/jewellery/${product.slug}`} className="mt-1 block">
            <h3 className="truncate text-body-medium font-semibold text-text-primary group-hover:underline">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            {displayPrice !== undefined ? (
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-body-medium font-semibold text-text-primary">
                  {formatCurrency(displayPrice)}
                </span>
                {originalPrice !== undefined ? (
                  <span className="text-caption-2-regular text-text-tertiary line-through">
                    {formatCurrency(originalPrice)}
                  </span>
                ) : null}
              </div>
            ) : (
              <span className="text-caption-1-regular text-text-tertiary">Price on enquiry</span>
            )}
            <p className="text-caption-2-regular text-text-tertiary">
              {product.variants.length} {product.variants.length === 1 ? 'variant' : 'variants'}
            </p>
          </div>

          <Link
            href={`/jewellery/${product.slug}`}
            aria-label={`View ${product.name}`}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-opacity duration-150 hover:opacity-90"
          >
            <RiArrowRightLine className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
