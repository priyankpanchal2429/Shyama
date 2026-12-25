import { Divider } from '@/components/base/divider/divider';
import { NavButton, type NavIconName } from '@/components/ui/NavButton';

const QUICK_ACTIONS: Array<{ label: string; href: string; iconName: NavIconName }> = [
  { label: 'Appointments', href: '/admin/appointments', iconName: 'calendar-check' },
  { label: 'Add product', href: '/admin/products', iconName: 'add' },
  { label: 'Low stock', href: '/admin/inventory', iconName: 'alert' },
  { label: 'Nail services', href: '/admin/nail-services', iconName: 'sparkling' },
  { label: 'Pop-up events', href: '/admin/events', iconName: 'calendar-event' },
];

const TELEMETRY_SLOTS = [
  'Pending appointments',
  'Confirmed bookings',
  'Low-stock items',
  'New enquiries',
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
        <div>
          <p className="text-caption-1-semibold text-brand-gold-ink">Operations</p>
          <h1 className="font-serif text-display-4 font-medium text-text-primary">Dashboard</h1>
        </div>
        <NavButton
          href="/admin/appointments"
          variant="primary"
          size="medium"
          trailingIconName="arrow-right"
        >
          Review appointments
        </NavButton>
      </div>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TELEMETRY_SLOTS.map((label) => (
          <div
            key={label}
            className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card"
          >
            <p className="text-caption-1-medium text-text-secondary">{label}</p>
            <p className="mt-2 text-title-1-medium tabular-nums text-text-primary">&mdash;</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h2 id="quick-actions-heading" className="text-title-2-medium text-text-primary">
          Quick actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUICK_ACTIONS.map((action) => (
            <NavButton
              key={action.href}
              href={action.href}
              variant="secondary"
              size="medium"
              leadingIconName={action.iconName}
              className="h-auto min-h-[44px] justify-start px-3.5 py-3 text-left"
            >
              {action.label}
            </NavButton>
          ))}
        </div>
      </section>

      <Divider />

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
        <p className="text-body-medium text-text-primary">Recent activity</p>
        <p className="mt-1 text-body-regular text-text-secondary">
          Live appointment requests and stock alerts appear here once database services connect.
        </p>
      </div>
    </div>
  );
}
