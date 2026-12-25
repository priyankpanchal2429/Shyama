import { Divider } from '@/components/base/divider/divider';
import { NavButton } from '@/components/ui/NavButton';
import { SectionHeading } from '@/components/ui/LuxuryPrimitives';

export default function JewelleryPage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Collections"
          title="Jewellery"
          subtitle="Anti-Tarnish and 18K Gold-Plated pieces with WhatsApp concierge."
        />
        <NavButton href="/pop-ups" variant="secondary" size="medium" trailingIconName="arrow-right">
          Weekend pop-ups
        </NavButton>
      </div>

      <Divider />

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center shadow-card">
        <p className="font-serif text-title-2-medium text-text-primary">Curated pieces</p>
        <p className="mt-1 text-body-regular text-text-secondary">
          Live categories, variants, and stock availability appear here once connected.
        </p>
      </div>
    </div>
  );
}
