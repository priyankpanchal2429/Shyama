import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function CustomersModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Client Directory"
      title="Customers"
      description="Search verified customers, review appointment history and WhatsApp enquiries, and enable or disable accounts without exposing sensitive credentials."
      phaseNote="Connects to /api/admin/v1/users in Phase 5."
    />
  );
}
