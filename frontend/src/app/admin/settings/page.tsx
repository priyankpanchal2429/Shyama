import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function SettingsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Global Configuration"
      title="Business Settings"
      description="Configure business name, official logo, WhatsApp concierge number, studio address, business hours, appointment availability, currency, and social links."
      phaseNote="Connects to /api/admin/v1/settings in Phase 5."
    />
  );
}
