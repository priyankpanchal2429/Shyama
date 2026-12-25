import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function ProductsModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Catalogue Management"
      title="Jewellery Products"
      description="Create, edit, archive, restore, publish, and manage multi-image Cloudinary uploads, variants, SKUs, and INR pricing across collections."
      phaseNote="Connects to /api/admin/v1/products in Phase 6."
    />
  );
}
