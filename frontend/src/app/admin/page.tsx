import { Chip } from '@/components/base/badges/chip';
import { Divider } from '@/components/base/divider/divider';
import { NavButton, type NavIconName } from '@/components/ui/NavButton';

const QUICK_ACTIONS: Array<{ label: string; href: string; iconName: NavIconName }> = [
  { label: 'Review appointments', href: '/admin/appointments', iconName: 'calendar-check' },
  { label: 'Add jewellery product', href: '/admin/products', iconName: 'add' },
  { label: 'View low stock', href: '/admin/inventory', iconName: 'alert' },
  { label: 'Add nail service', href: '/admin/nail-services', iconName: 'sparkling' },
  { label: 'Create pop-up event', href: '/admin/events', iconName: 'calendar-event' },
];

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-caption-1-semibold text-brand-gold-ink">Operations overview</span>
              <Chip variant="caption" color="soft">
                Live telemetry pending Phase 2 &amp; 5
              </Chip>
            </div>
            <h1 className="font-serif text-display-4 font-medium text-text-primary">
              Business Dashboard
            </h1>
            <p className="max-w-2xl text-body-regular text-text-secondary">
              MongoDB-backed counts for appointments, active jewellery SKUs, low-stock alerts,
              registered customers, WhatsApp enquiries, and upcoming pop-ups connect here once
              backend APIs are enabled.
            </p>
          </div>
          <NavButton
            href="/admin/appointments"
            variant="primary"
            size="medium"
            trailingIconName="arrow-right"
          >
            Open appointments
          </NavButton>
        </div>
      </div>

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

      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
        <p className="text-body-medium text-text-primary">Zero hardcoded metrics</p>
        <p className="mt-1 text-body-regular text-text-secondary">
          Real-time BoardUI `StatCards` and `DataTable` views populate exclusively from authenticated
          MongoDB queries guarded by role-based permissions in Phases 2, 5, and 6.
        </p>
      </section>
    </div>
  );
}
