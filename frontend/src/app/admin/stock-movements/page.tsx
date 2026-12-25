import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function StockMovementsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Audit Ledger"
      title="Stock Movements"
      description="Immutable audit log of every stock change recording product, variant, previous quantity, delta, new quantity, movement type, reason, admin ID, and timestamp."
      phaseNote="Connects to /api/admin/v1/stock-movements in Phase 6."
    />
  );
}
