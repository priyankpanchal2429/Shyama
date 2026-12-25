import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
        Connection Unavailable
      </p>
      <h1 className="mt-3 font-serif text-3xl text-forest sm:text-4xl">
        You are currently offline
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
        Public boutique pages you have already visited remain available, while live appointment
        booking and account details require an active connection.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-[44px] items-center rounded-full bg-forest px-6 text-xs font-medium uppercase tracking-[0.18em] text-cream hover:bg-forest-hover"
      >
        Return Home
      </Link>
    </div>
  );
}
