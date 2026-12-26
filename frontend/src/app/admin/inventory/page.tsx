'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { RiArrowLeftRightLine, RiAlertLine, RiBox3Line } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  adjustAdminInventory,
  allocateAdminInventory,
  fetchAdminEvents,
  fetchAdminInventory,
} from '@/lib/admin-api';
import {
  STOCK_MOVEMENT_TYPES,
  type AdminInventoryRowDto,
  type InventoryLocationType,
  type PopUpEventDto,
  type StockMovementType,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function InventoryModulePage() {
  const { hasPermission } = useAdminSession();
  const isOnline = useOnlineStatus();
  const canAdjust = hasPermission('inventory:adjust') && isOnline;

  const [rows, setRows] = useState<AdminInventoryRowDto[]>([]);
  const [events, setEvents] = useState<PopUpEventDto[]>([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [locationFilter, setLocationFilter] = useState<'all' | InventoryLocationType>('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Selected adjustment row
  const [selectedRow, setSelectedRow] = useState<AdminInventoryRowDto | null>(null);
  const [movementType, setMovementType] = useState<StockMovementType>('stock_in');
  const [delta, setDelta] = useState('1');
  const [reason, setReason] = useState('');
  const [threshold, setThreshold] = useState('');

  // Allocation to pop-up event
  const [allocEventId, setAllocEventId] = useState('');
  const [allocQty, setAllocQty] = useState('1');
  const [allocReason, setAllocReason] = useState('Pop-up showcase allocation');

  const loadData = useCallback(async () => {
    setLoading(true);
    const [invRes, evtRes] = await Promise.all([
      fetchAdminInventory({
        lowStockOnly,
        locationType: locationFilter === 'all' ? undefined : locationFilter,
      }),
      fetchAdminEvents(),
    ]);
    if (invRes.ok) {
      setRows(invRes.data);
      if (!selectedRow && invRes.data[0]) {
        setSelectedRow(invRes.data[0]);
        setThreshold(String(invRes.data[0].lowStockThreshold));
      }
    }
    if (evtRes.ok) {
      const activeEvents = evtRes.data.filter(
        (e) => e.status === 'Upcoming' || e.status === 'Live'
      );
      setEvents(activeEvents);
      if (!allocEventId && activeEvents[0]) {
        setAllocEventId(activeEvents[0].id);
      }
    }
    setLoading(false);
  }, [lowStockOnly, locationFilter, selectedRow, allocEventId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAdjustSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRow) return;
    setErrorMsg(null);
    setFeedback(null);

    const rawAbs = Math.abs(Number(delta));
    if (!rawAbs) {
      setErrorMsg('Enter a non-zero quantity.');
      return;
    }

    const signedDelta =
      movementType === 'stock_out' || movementType === 'damaged' ? -rawAbs : rawAbs;

    const res = await adjustAdminInventory({
      productId: selectedRow.productId,
      variantId: selectedRow.variantId,
      locationType: selectedRow.locationType,
      locationId: selectedRow.locationId,
      movementType,
      quantityDelta: movementType === 'manual_adjustment' ? Number(delta) : signedDelta,
      reason,
      ...(threshold.trim() !== '' ? { lowStockThreshold: Number(threshold) } : {}),
    });

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }

    setFeedback(`Updated ${res.data.inventory.sku} stock to ${res.data.inventory.quantity}.`);
    setReason('');
    setSelectedRow(res.data.inventory);
    void loadData();
  };

  const handleAllocateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRow || !allocEventId) return;
    setErrorMsg(null);
    setFeedback(null);

    const res = await allocateAdminInventory({
      productId: selectedRow.productId,
      variantId: selectedRow.variantId,
      eventId: allocEventId,
      quantity: Number(allocQty),
      reason: allocReason,
    });

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }

    setFeedback(
      `Allocated stock to event. Remaining studio: ${res.data.studioQuantity}, event stock: ${res.data.eventQuantity}.`
    );
    void loadData();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Inventory</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Concurrency-safe variant inventory with audit trails &amp; pop-up event allocation.
          </p>
        </div>

        <Link
          href="/admin/stock-movements"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
        >
          <RiArrowLeftRightLine className="size-4" aria-hidden="true" />
          <span>Movement History</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['all', 'studio', 'event'] as const).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setLocationFilter(loc)}
              className={cx(
                'h-9 cursor-pointer rounded-full border px-4 text-caption-1-medium capitalize transition-colors',
                locationFilter === loc
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary'
              )}
            >
              {loc === 'all' ? 'All Locations' : loc}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-caption-1-medium text-text-primary">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
            className="size-4 accent-brand-forest"
          />
          <span>Low-stock alerts only</span>
        </label>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {feedback ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-background-secondary-default px-4 py-3 text-caption-1-medium text-text-primary">
          {feedback}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inventory List */}
        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="h-56 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : rows.length > 0 ? (
            rows.map((row) => {
              const selected = selectedRow?.id === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    setSelectedRow(row);
                    setThreshold(String(row.lowStockThreshold));
                  }}
                  className={cx(
                    'flex w-full cursor-pointer items-center justify-between gap-4 rounded-3xl border bg-background-primary-default p-4 text-left shadow-xs transition-colors',
                    selected
                      ? 'border-brand-forest'
                      : 'border-separator-border hover:border-border-button-hover'
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-caption-2-semibold text-brand-gold-ink tabular-nums">
                        {row.sku}
                      </span>
                      <span className="rounded-full bg-background-secondary-default px-2 py-0.5 text-[11px] font-medium capitalize text-text-secondary">
                        {row.locationType}
                      </span>
                      {row.isLowStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                          <RiAlertLine className="size-3" aria-hidden="true" />
                          Low Stock
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 truncate text-body-medium font-semibold text-text-primary">
                      {row.productName} — {row.variantLabel}
                    </h3>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-title-2-semibold text-text-primary tabular-nums">
                      {row.quantity}
                    </p>
                    <p className="text-[11px] text-text-tertiary tabular-nums">
                      Alert &le; {row.lowStockThreshold}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No inventory items match filters</p>
            </div>
          )}
        </div>

        {/* Right Controls: Adjust + Event Allocation */}
        <aside className="space-y-5 lg:col-span-5">
          {canAdjust && selectedRow ? (
            <>
              <form
                onSubmit={handleAdjustSubmit}
                className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-title-3-semibold text-text-primary">Stock Adjustment</h2>
                  <RiBox3Line className="size-5 text-brand-gold-ink" aria-hidden="true" />
                </div>
                <p className="text-caption-1-medium text-text-secondary">
                  {selectedRow.productName} ({selectedRow.sku}) · Current:{' '}
                  <strong className="text-text-primary">{selectedRow.quantity}</strong>
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Movement Type
                    </label>
                    <select
                      value={movementType}
                      onChange={(e) => setMovementType(e.target.value as StockMovementType)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-2.5 text-caption-1-regular"
                    >
                      {STOCK_MOVEMENT_TYPES.filter(
                        (t) => t !== 'allocation_in' && t !== 'allocation_out'
                      ).map((t) => (
                        <option key={t} value={t}>
                          {t.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      {movementType === 'manual_adjustment' ? 'Signed Delta (+/-)' : 'Quantity'}
                    </label>
                    <input
                      type="number"
                      required
                      value={delta}
                      onChange={(e) => setDelta(e.target.value)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={threshold}
                      onChange={(e) => setThreshold(e.target.value)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">Reason</label>
                    <input
                      type="text"
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Restock / damage / audit"
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-brand-forest text-caption-1-medium text-brand-forest-ink"
                >
                  Apply Stock Movement
                </button>
              </form>

              {selectedRow.locationType === 'studio' && events.length > 0 ? (
                <form
                  onSubmit={handleAllocateSubmit}
                  className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs"
                >
                  <h2 className="text-title-3-semibold text-text-primary">
                    Allocate to Pop-up Event
                  </h2>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">Event</label>
                    <select
                      value={allocEventId}
                      onChange={(e) => setAllocEventId(e.target.value)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
                    >
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id}>
                          {evt.title} ({evt.startDate})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-text-secondary">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={allocQty}
                        onChange={(e) => setAllocQty(e.target.value)}
                        className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-text-secondary">Reason</label>
                      <input
                        type="text"
                        required
                        value={allocReason}
                        onChange={(e) => setAllocReason(e.target.value)}
                        className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-secondary-default text-caption-1-medium text-text-primary hover:bg-background-primary-default"
                  >
                    Transfer Studio Stock to Event
                  </button>
                </form>
              ) : null}
            </>
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-6 text-center">
              <p className="text-caption-1-medium text-text-primary">
                Select an inventory row to adjust or allocate stock.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
