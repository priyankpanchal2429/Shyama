'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RiArrowRightLine, RiDiamondLine, RiHeartFill, RiHeartLine } from '@remixicon/react';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from '@/components/base/toast/toast';
import { addWishlistItem, removeWishlistItem } from '@/lib/customer-api';
import { fetchCustomerSession } from '@/lib/public-api';
import { formatCurrency, type PublicProductDto } from '@shyama/shared';
import { cx } from '@/utils/cx';
import { StockBadge } from './StockBadge';

interface ProductCardProps {
  product: PublicProductDto;
  layout?: 'grid' | 'rail' | 'compact';
  staggerIndex?: number;
  isWishlisted?: boolean;
  onWishlistChange?: (productId: string, saved: boolean) => void;
  onQuickView?: (product: PublicProductDto) => void;
}

export function ProductCard({
  product,
  layout = 'grid',
  staggerIndex = 0,
  isWishlisted = false,
  onWishlistChange,
  onQuickView,
}: ProductCardProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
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
  const compact = layout === 'compact' || layout === 'rail';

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
      sizes={compact ? '160px' : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'}
      className="object-cover"
    />
  ) : (
    <div className="flex h-full items-center justify-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
        <RiDiamondLine className="size-5" aria-hidden="true" />
      </span>
    </div>
  );

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0.8, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              duration: 0.36,
              delay: Math.min(staggerIndex * 0.045, 0.28),
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className={cx(
        'group flex flex-col justify-between rounded-[20px] border border-separator-border bg-background-primary-default shadow-xs transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-border-button-hover',
        compact ? 'w-[146px] shrink-0 snap-start p-2.5 sm:w-[172px]' : 'p-3 sm:p-4'
      )}
    >
      <div
        className={cx(
          'relative overflow-hidden rounded-xl bg-background-tertiary-default',
          compact ? 'h-[112px] sm:h-32' : 'h-40 rounded-2xl sm:h-52'
        )}
      >
        {onQuickView ? (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="block h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            {mediaContent}
          </button>
        ) : (
          <Link
            href={`/jewellery/${product.slug}`}
            className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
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
            'absolute right-1.5 top-1.5 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background-primary-default/95 shadow-xs transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
            saved ? 'text-text-error-primary' : 'text-text-secondary hover:text-text-primary'
          )}
        >
          {saved ? (
            <RiHeartFill className="size-4" aria-hidden="true" />
          ) : (
            <RiHeartLine className="size-4" aria-hidden="true" />
          )}
        </button>

        {primaryVariant?.salePriceInr !== undefined ? (
          <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-brand-forest px-2 py-0.5 text-[11px] font-semibold text-brand-forest-ink">
            Sale
          </span>
        ) : null}
      </div>

      <div className={cx('flex flex-1 flex-col justify-between px-0.5', compact ? 'mt-2.5 gap-1.5' : 'mt-3 gap-2.5')}>
        <div>
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded"
            >
              <h3
                className={cx(
                  'truncate font-semibold text-text-primary group-hover:underline',
                  compact ? 'text-[13px]' : 'text-body-medium'
                )}
              >
                {product.name}
              </h3>
            </button>
          ) : (
            <Link
              href={`/jewellery/${product.slug}`}
              className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <h3
                className={cx(
                  'truncate font-semibold text-text-primary group-hover:underline',
                  compact ? 'text-[13px]' : 'text-body-medium'
                )}
              >
                {product.name}
              </h3>
            </Link>
          )}

          <p className="truncate text-xs text-text-secondary">
            {product.category?.name ?? product.collection}
          </p>

          <div className="mt-1 flex items-center gap-1.5 truncate text-xs tabular-nums">
            <StockBadge status={overallStatus} variant="inline" />
            <span className="text-text-tertiary">
              · {product.variants.length} var.
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="min-w-0">
            {displayPrice !== undefined ? (
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className={cx('font-bold text-text-primary', compact ? 'text-sm' : 'text-body-medium font-semibold')}>
                  {formatCurrency(displayPrice)}
                </span>
                {originalPrice !== undefined && !compact ? (
                  <span className="text-xs text-text-tertiary line-through">
                    {formatCurrency(originalPrice)}
                  </span>
                ) : null}
              </div>
            ) : (
              <span className="text-xs text-text-tertiary">On enquiry</span>
            )}
          </div>

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <RiArrowRightLine className="size-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={`/jewellery/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <RiArrowRightLine className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
