'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RiArrowRightLine, RiDiamondLine, RiHeartFill, RiHeartLine } from '@remixicon/react';
import { toast } from '@/components/base/toast/toast';
import { addWishlistItem, removeWishlistItem } from '@/lib/customer-api';
import { fetchCustomerSession } from '@/lib/public-api';
import { formatCurrency, type PublicProductDto } from '@shyama/shared';
import { cx } from '@/utils/cx';
import { StockBadge } from './StockBadge';

interface ProductCardProps {
  product: PublicProductDto;
  layout?: 'grid' | 'rail';
  isWishlisted?: boolean;
  onWishlistChange?: (productId: string, saved: boolean) => void;
  onQuickView?: (product: PublicProductDto) => void;
}

export function ProductCard({
  product,
  layout = 'grid',
  isWishlisted = false,
  onWishlistChange,
  onQuickView,
}: ProductCardProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(isWishlisted);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    setSaved(isWishlisted);
  }, [isWishlisted]);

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

  const handleWishlistClick = async () => {
    if (toggling) return;
    setToggling(true);
    const session = await fetchCustomerSession();
    if (!session) {
      setToggling(false);
      toast.info('Sign in to save items to your wishlist');
      router.push(`/account?next=${encodeURIComponent(`/jewellery/${product.slug}`)}`);
      return;
    }

    if (saved) {
      const res = await removeWishlistItem(product.id);
      setToggling(false);
      if (res.ok) {
        setSaved(false);
        onWishlistChange?.(product.id, false);
        toast.info(`Removed ${product.name} from wishlist`);
      } else {
        toast.error(res.message);
      }
    } else {
      const res = await addWishlistItem(product.id);
      setToggling(false);
      if (res.ok) {
        setSaved(true);
        onWishlistChange?.(product.id, true);
        toast.success(`Saved ${product.name} to wishlist`);
      } else {
        toast.error(res.message);
      }
    }
  };

  const mediaContent = product.images[0] ? (
    <Image
      src={product.images[0]}
      alt={product.name}
      fill
      sizes="(max-width: 640px) 55vw, (max-width: 1024px) 33vw, 25vw"
      className="object-cover"
    />
  ) : (
    <div className="flex h-full items-center justify-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
        <RiDiamondLine className="size-6" aria-hidden="true" />
      </span>
    </div>
  );

  return (
    <article
      className={cx(
        'group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs transition-colors duration-150 hover:border-border-button-hover sm:p-4',
        layout === 'rail' && 'w-[206px] shrink-0 snap-start md:w-auto'
      )}
    >
      <div className="relative h-40 overflow-hidden rounded-2xl bg-background-secondary-default sm:h-52">
        {onQuickView ? (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="block h-full w-full cursor-pointer text-left"
          >
            {mediaContent}
          </button>
        ) : (
          <Link href={`/jewellery/${product.slug}`} className="block h-full w-full">
            {mediaContent}
          </Link>
        )}

        <button
          type="button"
          disabled={toggling}
          onClick={(e) => {
            e.stopPropagation();
            void handleWishlistClick();
          }}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={cx(
            'absolute right-2 top-2 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full bg-background-primary-default/95 shadow-2xs transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95',
            saved ? 'text-rose-600' : 'text-text-secondary hover:text-text-primary'
          )}
        >
          {saved ? (
            <RiHeartFill className="size-4" aria-hidden="true" />
          ) : (
            <RiHeartLine className="size-4" aria-hidden="true" />
          )}
        </button>

        {primaryVariant?.salePriceInr !== undefined ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-brand-forest px-2.5 py-0.5 text-xs font-semibold text-brand-forest-ink">
            Sale
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5 px-1">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-caption-2-medium text-brand-gold-ink">
              {product.category?.name ?? product.collection}
            </span>
            <StockBadge status={overallStatus} />
          </div>

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="mt-1 block w-full cursor-pointer text-left"
            >
              <h3 className="truncate text-body-medium font-semibold text-text-primary group-hover:underline">
                {product.name}
              </h3>
            </button>
          ) : (
            <Link href={`/jewellery/${product.slug}`} className="mt-1 block">
              <h3 className="truncate text-body-medium font-semibold text-text-primary group-hover:underline">
                {product.name}
              </h3>
            </Link>
          )}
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

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-colors duration-150 hover:brightness-110 active:brightness-95"
            >
              <RiArrowRightLine className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={`/jewellery/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-colors duration-150 hover:brightness-110 active:brightness-95"
            >
              <RiArrowRightLine className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
