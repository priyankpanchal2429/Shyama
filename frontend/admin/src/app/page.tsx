import Link from 'next/link';

const QUICK_ACTIONS = [
  { label: 'Review Appointments', href: '/appointments' },
  { label: 'Add Jewellery Product', href: '/products' },
  { label: 'View Low Stock', href: '/inventory' },
  { label: 'Add Nail Service', href: '/nail-services' },
  { label: 'Create Pop-up Event', href: '/events' },
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-hairline pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
          Operations Overview
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-forest sm:text-4xl">
          Business Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
          Live MongoDB statistics (appointment counts, active jewellery SKUs, low-stock alerts,
          registered customers, recent WhatsApp enquiries, and upcoming pop-ups) connect here in
          Phase 5—no hardcoded metrics are displayed.
        </p>
      </div>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading" className="space-y-4">
        <h2 id="quick-actions-heading" className="font-serif text-2xl text-forest">
          Quick Actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex min-h-[44px] items-center justify-between rounded-xl border border-hairline bg-white px-4 py-3 text-sm font-medium text-forest transition-colors hover:border-gold hover:bg-cream-elevated"
            >
              <span>{action.label}</span>
              <span aria-hidden="true" className="text-gold-ink">
                -&gt;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Metrics Placeholder Grid */}
      <section className="rounded-xl border border-hairline bg-white p-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-ink">
          Live Database Telemetry Pending Phase 2 &amp; 5
        </p>
        <p className="mt-2 text-sm text-ink-secondary">
          Once backend authentication and MongoDB aggregation endpoints are wired in Phases 2 and 5,
          this dashboard renders real-time operational figures guarded by role-based permissions.
        </p>
      </section>
    </div>
  );
}
