import Link from 'next/link';

export default function AdminOfflinePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
        Network Required
      </p>
      <h1 className="mt-3 font-serif text-3xl text-forest sm:text-4xl">
        Admin Console Offline
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
        For security and data integrity, private customer records, appointment approvals, and
        inventory adjustments are disabled while offline and are never cached in browser storage.
      </p>
      <Link
        href="/admin"
        className="mt-8 inline-flex min-h-[44px] items-center rounded-full bg-forest px-6 text-xs font-medium uppercase tracking-[0.18em] text-cream hover:bg-forest-hover"
      >
        Retry Connection
      </Link>
    </div>
  );
}
