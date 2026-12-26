import type { StockAvailabilityStatus } from '@shyama/shared';
import { StatusDot } from '@/components/base/badges/status-dot';
import { cx } from '@/utils/cx';

const STATUS_META: Record<
  StockAvailabilityStatus,
  { label: string; dotColor: 'green' | 'yellow' | 'indigo'; pillClass: string }
> = {
  in_stock: {
    label: 'In Stock',
    dotColor: 'green',
    pillClass: 'bg-background-secondary-default text-text-primary',
  },
  low_stock: {
    label: 'Low Stock',
    dotColor: 'yellow',
    pillClass: 'bg-background-secondary-default text-brand-gold-ink',
  },
  out_of_stock: {
    label: 'Out of Stock',
    dotColor: 'indigo',
    pillClass: 'bg-background-secondary-default text-text-tertiary',
  },
};

export function StockBadge({
  status,
  className,
}: {
  status: StockAvailabilityStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption-2-medium',
        meta.pillClass,
        className
      )}
    >
      <StatusDot color={meta.dotColor} />
      <span>{meta.label}</span>
    </span>
  );
}
