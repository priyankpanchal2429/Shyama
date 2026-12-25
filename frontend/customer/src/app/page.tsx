import Link from 'next/link';
import { EditorialCard, SectionHeading } from '@/components/ui/LuxuryPrimitives';

export default function CustomerHomePage() {
  return (
    <div>
      {/* Luxury Editorial Hero */}
      <section className="border-b border-hairline bg-forest text-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-soft">
              Private Studio &amp; Curated Adornments
            </p>
            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.1] text-cream sm:text-6xl">
              Bespoke Nail Artistry &amp; Timeless Everyday Jewellery
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-cream/85 sm:text-base">
              An intimate, appointment-only nail atelier paired with curated Anti-Tarnish and 18K
              Gold-Plated jewellery—crafted for quiet luxury and everyday poise.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/nail-studio"
                className="inline-flex min-h-[44px] items-center rounded-full bg-cream px-6 text-xs font-medium uppercase tracking-[0.18em] text-forest transition-colors hover:bg-gold-subtle"
              >
                Explore Nail Studio
              </Link>
              <Link
                href="/jewellery"
                className="inline-flex min-h-[44px] items-center rounded-full border border-gold/60 px-6 text-xs font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:border-gold hover:bg-forest-hover"
              >
                Discover Jewellery
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Brand Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="The Shyama World"
          title="Crafted Across Four Experiences"
          subtitle="Browse our studio services, jewellery collections, weekend pop-ups, and editorial portfolio freely. Registration is required only when requesting a private nail appointment."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <EditorialCard
            eyebrow="By Appointment Only"
            title="Private Nail Studio"
            description="Individualized nail care, editorial nail art, and serene one-on-one sessions with transparent INR pricing and durations."
            href="/nail-studio"
            ctaLabel="View Studio Services"
          />
          <EditorialCard
            eyebrow="Curated Editions"
            title="Anti-Tarnish &amp; 18K Gold-Plated"
            description="Everyday waterproof pieces and heirloom-inspired 18K gold-plated designs with direct WhatsApp concierge enquiries."
            href="/jewellery"
            ctaLabel="Browse Collections"
          />
          <EditorialCard
            eyebrow="Weekend Showcases"
            title="Pop-up Events"
            description="Experience our jewellery in person at curated weekend pop-up stalls, complete with dates, timings, and directions."
            href="/pop-ups"
            ctaLabel="Upcoming Pop-ups"
          />
        </div>
      </section>

      {/* Phase 1 Foundation Notice */}
      <section className="border-t border-hairline bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-hairline bg-cream p-6 sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
              Phase 1 — Design &amp; PWA Foundation
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              This homepage shell establishes the shared design tokens, editorial typography, mobile
              bottom navigation, and BFF proxy foundation. Live catalog, nail portfolio, pop-up
              events, and gallery feeds connect in Phases 2 and 3.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
