'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  RiArrowRightUpLine,
  RiBox3Line,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiCustomerService2Line,
  RiDiamondLine,
  RiGroupLine,
  RiSparklingLine,
} from '@remixicon/react';
import { CustomerAppQrCard } from '@/components/admin/CustomerAppQrCard';
import { NavButton } from '@/components/ui/NavButton';
import { fetchAdminDashboard } from '@/lib/admin-api';
import {
  formatCurrency,
  formatEventDateDdMmmYy,
  formatStudioDateTime,
  formatTimeRange12Hour,
  type AdminDashboardStatsDto,
} from '@shyama/shared';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStatsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAdminDashboard().then((res) => {
      if (!active) return;
      if (res.ok) {
        setStats(res.data.stats);
      } else {
        setErrorMsg(res.message);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const kpiCards = [
    {
      label: 'Total Requests',
      value: stats?.totalAppointmentRequests ?? 0,
      href: '/admin/appointments',
      Icon: RiCalendarCheckLine,
    },
    {
      label: 'Active Products',
      value: stats?.totalActiveProducts ?? 0,
      href: '/admin/products',
      Icon: RiDiamondLine,
    },
    {
      label: 'Low Stock Variants',
      value: stats?.lowStockProducts ?? 0,
      href: '/admin/inventory',
      Icon: RiBox3Line,
    },
    {
      label: 'Customers',
      value: stats?.totalCustomers ?? 0,
      href: '/admin/customers',
      Icon: RiGroupLine,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Live Forest Green Summary Header */}
      <section className="rounded-3xl bg-brand-forest p-6 text-brand-forest-ink shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-caption-1-medium text-brand-forest-ink/75">Live Studio Telemetry</p>
            <h1 className="text-title-1-semibold text-brand-forest-ink sm:text-display-4-semibold">
              Studio Overview
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <NavButton
              href="#customer-qr"
              variant="secondary"
              size="small"
              className="rounded-full px-4"
            >
              Customer QR
            </NavButton>
            <NavButton
              href="/admin/products"
              variant="secondary"
              size="small"
              leadingIconName="add"
              className="rounded-full px-4"
            >
              Add Product
            </NavButton>
            <NavButton
              href="/admin/nail-services"
              variant="secondary"
              size="small"
              leadingIconName="sparkling"
              className="rounded-full px-4"
            >
              Add Nail Service
            </NavButton>
            <NavButton
              href="/admin/events"
              variant="secondary"
              size="small"
              leadingIconName="calendar-check"
              className="rounded-full px-4"
            >
              Create Pop-up Event
            </NavButton>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-4">
          <div>
            <p className="text-title-2-semibold tabular-nums">
              {loading ? '—' : stats?.pendingAppointments ?? 0}
            </p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Pending Appointments</p>
          </div>
          <div>
            <p className="text-title-2-semibold tabular-nums">
              {loading ? '—' : stats?.confirmedAppointments ?? 0}
            </p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Confirmed</p>
          </div>
          <div>
            <p className="text-title-2-semibold tabular-nums">
              {loading ? '—' : stats?.upcomingAppointments ?? 0}
            </p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Upcoming</p>
          </div>
        </div>
      </section>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 2x2 Live Database KPIs */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-8">
          {kpiCards.map((card) => {
            const Icon = card.Icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs transition-colors duration-150 hover:border-border-button-hover sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-background-secondary-default text-text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink">
                    <RiArrowRightUpLine className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-5">
                  <p className="text-display-4-semibold text-text-primary tabular-nums">
                    {loading ? '—' : card.value}
                  </p>
                  <p className="mt-0.5 text-caption-1-medium text-text-secondary">{card.label}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Right Quick Actions */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-title-3-semibold text-text-primary">Quick actions</h2>
              <RiSparklingLine className="size-4 text-text-tertiary" aria-hidden="true" />
            </div>

            {[
              {
                title: 'Review Appointments',
                subtitle: `${stats?.pendingAppointments ?? 0} pending`,
                href: '/admin/appointments',
              },
              {
                title: 'View Low Stock',
                subtitle: `${stats?.lowStockProducts ?? 0} variants flagged`,
                href: '/admin/inventory',
              },
              {
                title: 'Manage Categories',
                subtitle: 'Organize jewellery catalogue',
                href: '/admin/categories',
              },
            ].map((row) => (
              <Link
                key={row.title}
                href={row.href}
                className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default p-3.5 transition-colors hover:bg-background-secondary-hover"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-medium text-text-primary">{row.title}</p>
                  <p className="truncate text-caption-1-regular text-text-secondary">
                    {row.subtitle}
                  </p>
                </div>
                <RiArrowRightUpLine className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </aside>
      </div>

      {/* Bottom: Live Recent Enquiries + Upcoming Pop-up Events */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiCustomerService2Line className="size-4 text-brand-gold-ink" aria-hidden="true" />
              <h2 className="text-title-3-semibold text-text-primary">Recent Enquiries</h2>
            </div>
            <Link
              href="/admin/enquiries"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              View all
            </Link>
          </div>
          {stats?.recentEnquiries && stats.recentEnquiries.length > 0 ? (
            <div className="space-y-2.5">
              {stats.recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default px-3.5 py-2.5 text-caption-1-regular"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-primary">
                      {enq.productName} ({enq.variantLabel})
                    </p>
                    <p className="truncate text-text-secondary tabular-nums">
                      {enq.referenceCode} · {formatCurrency(enq.priceInr)} ·{' '}
                      {formatStudioDateTime(enq.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-background-primary-default px-2.5 py-0.5 text-xs font-medium text-text-primary">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-caption-1-regular text-text-secondary">
              No customer enquiries recorded yet.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiCalendarEventLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
              <h2 className="text-title-3-semibold text-text-primary">Upcoming Pop-up Events</h2>
            </div>
            <Link
              href="/admin/events"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              Manage
            </Link>
          </div>
          {stats?.upcomingEvents && stats.upcomingEvents.length > 0 ? (
            <div className="space-y-2.5">
              {stats.upcomingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default px-3.5 py-2.5 text-caption-1-regular"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-primary">{evt.title}</p>
                    <p className="truncate text-text-secondary tabular-nums">
                      {evt.venue} · {formatEventDateDdMmmYy(evt.startDate)} ·{' '}
                      {formatTimeRange12Hour(evt.startTime, evt.endTime)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-forest px-2.5 py-0.5 text-xs font-medium text-brand-forest-ink">
                    {evt.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-caption-1-regular text-text-secondary">
              No upcoming pop-up events scheduled yet.
            </p>
          )}
        </section>
      </div>

      <CustomerAppQrCard />
    </div>
  );
}
