'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { fetchAdminEnquiries, updateAdminEnquiry } from '@/lib/admin-api';
import {
  ENQUIRY_STATUSES,
  formatCurrency,
  formatStudioDateTime,
  type EnquiryDto,
  type EnquiryStatus,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function EnquiriesModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('enquiries:manage');

  const [enquiries, setEnquiries] = useState<EnquiryDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editNotes, setEditNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminEnquiries({
      status: statusFilter === 'All' ? undefined : statusFilter,
      search,
      limit: 50,
    });
    if (res.ok) setEnquiries(res.data);
    setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
  }, [load]);

  const startEdit = (enq: EnquiryDto) => {
    setEditingId(enq.id);
    setEditStatus(enq.status);
    setEditNotes(enq.internalNotes ?? '');
    setErrorMsg(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setErrorMsg(null);
    const res = await updateAdminEnquiry(editingId, {
      status: editStatus,
      internalNotes: editNotes.trim() || undefined,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setEditingId(null);
    void load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">WhatsApp Enquiries</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Track product leads, follow-ups, conversions, and internal sales notes.
          </p>
        </div>

        <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-separator-border bg-background-primary-default px-3.5">
          <RiSearchLine className="size-4 text-text-tertiary" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, SKU, client"
            className="w-full bg-transparent text-caption-1-regular focus:outline-none"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', ...ENQUIRY_STATUSES] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={cx(
              'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors',
              statusFilter === status
                ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                : 'border-separator-border bg-background-primary-default text-text-secondary'
            )}
          >
            {status}
          </button>
        ))}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {loading ? (
        <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      ) : enquiries.length > 0 ? (
        <div className="space-y-3">
          {enquiries.map((enq) => (
            <article
              key={enq.id}
              className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-caption-2-semibold text-brand-gold-ink tabular-nums">
                      {enq.referenceCode}
                    </span>
                    <span className="rounded-full bg-background-secondary-default px-2.5 py-0.5 text-[11px] font-semibold">
                      {enq.status}
                    </span>
                  </div>
                  <h2 className="text-body-medium font-semibold text-text-primary">
                    {enq.productName} ({enq.variantLabel}) · SKU {enq.sku} ·{' '}
                    {formatCurrency(enq.priceInr)}
                  </h2>
                  <p className="text-caption-1-regular text-text-secondary">
                    {enq.customerName
                      ? `${enq.customerName} (${enq.customerPhone})`
                      : 'Guest Visitor'}{' '}
                    · {formatStudioDateTime(enq.createdAt)}
                  </p>
                  {enq.internalNotes ? (
                    <p className="text-caption-1-regular text-text-tertiary">
                      Notes: {enq.internalNotes}
                    </p>
                  ) : null}
                </div>

                {canManage ? (
                  <button
                    type="button"
                    onClick={() => startEdit(enq)}
                    className="h-8 cursor-pointer rounded-full border border-separator-border px-3.5 text-caption-2-medium text-text-primary"
                  >
                    Update Status
                  </button>
                ) : null}
              </div>

              {editingId === enq.id ? (
                <form
                  onSubmit={handleSave}
                  className="grid gap-3 border-t border-separator-border pt-3 sm:grid-cols-3 items-end"
                >
                  <div>
                    <label className="text-[11px] text-text-secondary">Enquiry Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
                    >
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-text-secondary">Internal Notes</label>
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Follow-up notes"
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="h-9 flex-1 cursor-pointer rounded-full bg-brand-forest text-caption-2-medium text-brand-forest-ink"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="h-9 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">No enquiries found</p>
        </div>
      )}
    </div>
  );
}
