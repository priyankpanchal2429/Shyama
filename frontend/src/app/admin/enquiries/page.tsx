import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function EnquiriesModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="WhatsApp Concierge"
      title="Enquiries"
      description="Track all WhatsApp-initiated jewellery enquiries by reference, product, variant, INR price at enquiry time, customer info, status, and internal notes."
      phaseNote="Connects to /api/admin/v1/enquiries in Phase 5."
    />
  );
}
