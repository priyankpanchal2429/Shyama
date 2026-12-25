import { Divider } from '@/components/base/divider/divider';
import { NavButton } from '@/components/ui/NavButton';
import { SectionHeading } from '@/components/ui/LuxuryPrimitives';

export default function NailStudioPage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="By appointment"
          title="Private Nail Studio"
          subtitle="Bespoke extensions, gel overlays, and hand-painted nail art."
        />
        <NavButton href="/account" variant="primary" size="medium" leadingIconName="calendar-check">
          Book appointment
        </NavButton>
      </div>

      <Divider />

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center shadow-card">
        <p className="font-serif text-title-2-medium text-text-primary">Studio menu &amp; portfolio</p>
        <p className="mt-1 text-body-regular text-text-secondary">
          Services, INR pricing, and available time slots appear here once connected.
        </p>
      </div>
    </div>
  );
}
