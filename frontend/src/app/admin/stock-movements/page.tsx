'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RiArrowLeftLine } from '@remixicon/react';
import { fetchAdminStockMovements } from '@/lib/admin-api';
import {
  formatStudioDateTime,
  type AdminStockMovementRowDto,
  type PaginationMeta,
} from '@shyama/shared';

export default function StockMovementsModulePage() {
  const [items, setItems] = useState<AdminStockMovementRowDto[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchAdminStockMovements({ page, limit: 25 }).then((res) => {
      if (!active) return;
      if (res.ok) {
        setItems(res.data);
        if (res.meta) setMeta(res.meta);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Stock Movements</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Immutable audit log of every stock-in, stock-out, damage, return, and event transfer.
          </p>
        </div>

        <Link
          href="/admin/inventory"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary"
        >
          <RiArrowLeftLine className="size-4" aria-hidden="true" />
          <span>Back to Inventory</span>
        </Link>
      </div>

      {loading ? (
        <div className="h-56 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      ) : items.length > 0 ? (
        <div className="space-y-3">
          {items.map((mov) => (
            <article
              key={mov.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-background-secondary-default px-2.5 py-0.5 text-[11px] font-semibold uppercase text-text-primary">
                    {mov.movementType.replace('_', ' ')}
                  </span>
                  <span className="text-caption-2-medium text-brand-gold-ink tabular-nums">
                    {mov.sku ?? mov.variantId}
                  </span>
                </div>
                <h2 className="text-body-medium font-semibold text-text-primary">
                  {mov.productName ?? 'Jewellery Product'} ({mov.variantLabel ?? 'Variant'})
                </h2>
                <p className="text-caption-1-regular text-text-secondary">
                  Reason: {mov.reason} · By {mov.adminName ?? 'Admin'} ·{' '}
                  {formatStudioDateTime(mov.createdAt)}
                </p>
              </div>

              <div className="text-right tabular-nums">
                <p
                  className={
                    mov.quantityChanged >= 0
                      ? 'text-title-3-semibold text-emerald-700 dark:text-emerald-400'
                      : 'text-title-3-semibold text-red-600 dark:text-red-400'
                  }
                >
                  {mov.quantityChanged >= 0 ? `+${mov.quantityChanged}` : mov.quantityChanged}
                </p>
                <p className="text-caption-2-regular text-text-tertiary">
                  {mov.previousQuantity} &rarr; {mov.newQuantity} ({mov.locationType})
                </p>
              </div>
            </article>
          ))}

          {meta.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:opacity-40"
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
                className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">No stock movements logged yet</p>
        </div>
      )}
    </div>
  );
}
