import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function CategoriesModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Catalogue Taxonomy"
      title="Product Categories"
      description="Configure jewellery categories (Earrings, Necklaces, Bracelets, Rings, Jewellery Sets, and custom categories) and display ordering."
      phaseNote="Connects to /api/admin/v1/categories in Phase 6."
    />
  );
}
