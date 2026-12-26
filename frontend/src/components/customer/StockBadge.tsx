import type { StockAvailabilityStatus } from '@shyama/shared';
import { cx } from '@/utils/cx';

const STATUS_META: Record<
  StockAvailabilityStatus,
  { label: string; textClass: string; pillClass: string }
> = {
  in_stock: {
    label: 'In Stock',
    textClass: 'text-brand-forest dark:text-brand-gold-soft',
    pillClass: 'bg-background-secondary-default text-brand-forest dark:text-brand-gold-soft',
  },
  low_stock: {
    label: 'Low Stock',
    textClass: 'text-brand-gold-ink',
    pillClass: 'bg-background-secondary-default text-brand-gold-ink',
  },
  out_of_stock: {
    label: 'Out of Stock',
    textClass: 'text-text-tertiary',
    pillClass: 'bg-background-tertiary-default text-text-tertiary',
  },
};

export function StockBadge({
  status,
  variant = 'pill',
  className,
}: {
  status: StockAvailabilityStatus;
  variant?: 'pill' | 'inline';
  className?: string;
}) {
  const meta = STATUS_META[status];
  if (variant === 'inline') {
    return (
      <span className={cx('text-xs font-medium', meta.textClass, className)}>{meta.label}</span>
    );
  }

  return (
    <span
      className={cx(
        'inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-medium',
        meta.pillClass,
        className
      )}
    >
      {meta.label}
    </span>
  );
}
