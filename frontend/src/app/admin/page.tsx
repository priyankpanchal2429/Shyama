import Link from 'next/link';
import {
  RiArrowRightUpLine,
  RiBox3Line,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiDiamondLine,
  RiSparklingLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { NavButton, type NavIconName } from '@/components/ui/NavButton';

const MODULES = [
  {
    title: 'Appointments',
    subtitle: 'Approve & schedule',
    href: '/admin/appointments',
    Icon: RiCalendarCheckLine,
  },
  {
    title: 'Jewellery Products',
    subtitle: 'SKUs & variants',
    href: '/admin/products',
    Icon: RiDiamondLine,
  },
  {
    title: 'Inventory',
    subtitle: 'Stock & movements',
    href: '/admin/inventory',
    Icon: RiBox3Line,
  },
  {
    title: 'Pop-up Events',
    subtitle: 'Weekend showcases',
    href: '/admin/events',
    Icon: RiCalendarEventLine,
  },
] as const;

const QUICK_ROWS: Array<{
  title: string;
  subtitle: string;
  href: string;
  iconName: NavIconName;
  action: string;
}> = [
  {
    title: 'Nail Services',
    subtitle: 'Pricing & durations',
    href: '/admin/nail-services',
    iconName: 'sparkling',
    action: 'Open',
  },
  {
    title: 'WhatsApp Enquiries',
    subtitle: 'Customer leads',
    href: '/admin/enquiries',
    iconName: 'calendar-check',
    action: 'Open',
  },
  {
    title: 'Business Settings',
    subtitle: 'Hours & WhatsApp',
    href: '/admin/settings',
    iconName: 'add',
    action: 'Edit',
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Curved Forest Green Summary Header */}
      <section className="rounded-3xl bg-brand-forest p-6 text-brand-forest-ink shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-caption-1-medium text-brand-forest-ink/75">Operations</p>
            <h1 className="text-title-1-semibold text-brand-forest-ink sm:text-display-4">
              Studio Overview
            </h1>
          </div>
          <NavButton
            href="/admin/products"
            variant="secondary"
            size="medium"
            leadingIconName="add"
            className="rounded-full px-4"
          >
            Add product
          </NavButton>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-4">
          <div>
            <p className="text-title-2-semibold tabular-nums">&mdash;</p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Pending</p>
          </div>
          <div>
            <p className="text-title-2-semibold tabular-nums">&mdash;</p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Confirmed</p>
          </div>
          <div>
            <p className="text-title-2-semibold tabular-nums">&mdash;</p>
            <p className="text-caption-1-regular text-brand-forest-ink/75">Low stock</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 2x2 Reference-Style Bento Cards */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-8">
          {MODULES.map((mod) => {
            const Icon = mod.Icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs transition-colors duration-150 hover:border-border-button-hover"
              >
                <div className="flex h-24 items-center justify-center rounded-2xl bg-background-secondary-default text-text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </div>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-body-medium font-semibold text-text-primary">
                      {mod.title}
                    </p>
                    <p className="truncate text-caption-1-regular text-text-secondary">
                      {mod.subtitle}
                    </p>
                  </div>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink">
                    <RiArrowRightUpLine className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Right Quick Action Rows */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-title-3-semibold text-text-primary">Quick actions</h2>
              <div className="flex items-center gap-1.5 text-text-tertiary">
                <RiSparklingLine className="size-4" aria-hidden="true" />
                <RiWhatsappLine className="size-4" aria-hidden="true" />
              </div>
            </div>
            <div className="space-y-3">
              {QUICK_ROWS.map((row) => (
                <div
                  key={row.title}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-body-medium text-text-primary">{row.title}</p>
                    <p className="truncate text-caption-1-regular text-text-secondary">
                      {row.subtitle}
                    </p>
                  </div>
                  <NavButton
                    href={row.href}
                    variant="primary"
                    size="small"
                    leadingIconName={row.iconName}
                    className="shrink-0 rounded-full px-3"
                  >
                    {row.action}
                  </NavButton>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
