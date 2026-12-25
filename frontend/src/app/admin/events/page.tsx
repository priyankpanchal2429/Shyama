import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function EventsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Weekend Showcases"
      title="Pop-up Events"
      description="Create, publish, cancel, and archive weekend jewellery pop-up stalls with venue details, Google Maps links, event photography, and featured collections."
      phaseNote="Connects to /api/admin/v1/events in Phases 5 & 6."
    />
  );
}
