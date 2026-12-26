'use client';

import { useCallback, useEffect, useState } from 'react';
import { RiSearchLine, RiUser3Line } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import {
  fetchAdminCustomerDetail,
  fetchAdminCustomers,
  setAdminCustomerStatus,
} from '@/lib/admin-api';
import {
  formatCurrency,
  formatIsoDobToDisplay,
  formatStudioDateTime,
  type AdminCustomerDetailDto,
  type UserDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function CustomersModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('customers:manage');

  const [customers, setCustomers] = useState<UserDto[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDetail, setSelectedDetail] = useState<AdminCustomerDetailDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminCustomers({ limit: 50, search });
    if (res.ok) setCustomers(res.data);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadCustomers(), 150);
    return () => window.clearTimeout(t);
  }, [loadCustomers]);

  const inspectCustomer = async (id: string) => {
    setErrorMsg(null);
    const res = await fetchAdminCustomerDetail(id);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setSelectedDetail(res.data);
  };

  const toggleStatus = async (user: UserDto) => {
    setErrorMsg(null);
    const res = await setAdminCustomerStatus(user.id, !user.isActive);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    void loadCustomers();
    if (selectedDetail?.user.id === user.id) {
      setSelectedDetail({ ...selectedDetail, user: res.data.user });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Customers</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Search verified clients, inspect booking &amp; enquiry history, and manage account status.
          </p>
        </div>

        <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-separator-border bg-background-primary-default px-3.5">
          <RiSearchLine className="size-4 text-text-tertiary" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, User ID, or phone number"
            className="w-full bg-transparent text-caption-1-regular text-text-primary focus:outline-none"
          />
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

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          {loading ? (
            <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : customers.length > 0 ? (
            customers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => void inspectCustomer(user.id)}
                className={cx(
                  'w-full cursor-pointer rounded-3xl border bg-background-primary-default p-4 text-left shadow-xs transition-colors',
                  selectedDetail?.user.id === user.id
                    ? 'border-brand-forest'
                    : 'border-separator-border hover:border-border-button-hover'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-body-medium font-semibold text-text-primary">
                      {user.fullName}
                    </p>
                    <p className="text-caption-1-regular text-text-secondary">
                      {user.userId ? `@${user.userId} · ` : ''}
                      {user.phoneNumber} · DOB {formatIsoDobToDisplay(user.dateOfBirth)}
                    </p>
                  </div>
                  <span
                    className={cx(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                      user.isActive
                        ? 'bg-brand-forest/15 text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold'
                        : 'bg-red-500/15 text-red-700 dark:text-red-300'
                    )}
                  >
                    {user.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No matching customers</p>
            </div>
          )}
        </div>

        <aside className="lg:col-span-6">
          {selectedDetail ? (
            <div className="space-y-5 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-separator-border pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-background-secondary-default text-text-primary">
                    <RiUser3Line className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-title-3-semibold text-text-primary">
                      {selectedDetail.user.fullName}
                    </h2>
                    <p className="text-caption-1-regular text-text-secondary">
                      {selectedDetail.user.phoneNumber} · DOB{' '}
                      {formatIsoDobToDisplay(selectedDetail.user.dateOfBirth)}
                    </p>
                  </div>
                </div>

                {canManage ? (
                  <button
                    type="button"
                    onClick={() => void toggleStatus(selectedDetail.user)}
                    className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
                  >
                    {selectedDetail.user.isActive ? 'Disable Account' : 'Reactivate Account'}
                  </button>
                ) : null}
              </div>

              <div className="space-y-2">
                <h3 className="text-caption-1-semibold text-text-primary">
                  Appointments ({selectedDetail.appointments.length})
                </h3>
                {selectedDetail.appointments.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDetail.appointments.slice(0, 5).map((a) => (
                      <div
                        key={a.id}
                        className="flex justify-between rounded-2xl bg-background-secondary-default px-3.5 py-2 text-caption-1-regular"
                      >
                        <span>
                          {a.service?.name ?? 'Studio Service'} · {formatStudioDateTime(a.startAt)}
                        </span>
                        <span className="font-medium">{a.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-caption-1-regular text-text-tertiary">No appointments</p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-caption-1-semibold text-text-primary">
                  WhatsApp Enquiries ({selectedDetail.enquiries.length})
                </h3>
                {selectedDetail.enquiries.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDetail.enquiries.slice(0, 5).map((enq) => (
                      <div
                        key={enq.id}
                        className="flex justify-between rounded-2xl bg-background-secondary-default px-3.5 py-2 text-caption-1-regular"
                      >
                        <span>
                          {enq.productName} ({enq.sku}) · {formatCurrency(enq.priceInr)}
                        </span>
                        <span className="font-medium">{enq.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-caption-1-regular text-text-tertiary">No enquiries</p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">Select a customer</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">
                Choose any client to inspect profile, bookings, and WhatsApp enquiries.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
