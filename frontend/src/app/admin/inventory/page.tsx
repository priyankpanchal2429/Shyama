import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function InventoryModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Stock Control"
      title="Inventory"
      description="Manage variant-level and location/pop-up-level stock quantities, low-stock alerts, stock-in, stock-out, damaged stock, and returns with transactional safety."
      phaseNote="Connects to /api/admin/v1/inventory in Phase 6."
    />
  );
}
