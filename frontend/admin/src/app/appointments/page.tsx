import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function AppointmentsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Studio Operations"
      title="Appointments"
      description="Manage appointment requests, filter by status and date, inspect calendar availability, approve without overlap, propose alternative slots, and mark visits completed."
      phaseNote="Connects to /api/v1/appointments and /api/v1/availability in Phase 6."
    />
  );
}
