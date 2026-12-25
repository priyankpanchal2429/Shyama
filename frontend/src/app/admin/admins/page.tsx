import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function AdminsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Access Control"
      title="Admin Management"
      description="Owner-controlled administration of Owner, Administrator, and Staff accounts and configurable role permissions."
      phaseNote="Connects to /api/admin/v1/admin/users in Phase 5."
    />
  );
}
