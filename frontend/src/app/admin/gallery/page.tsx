import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export default function GalleryModulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Curated Visuals"
      title="Gallery"
      description="Manually curate and organize editorial photography across Nail Art, Jewellery, Studio, and Pop-up Events categories."
      phaseNote="Connects to /api/admin/v1/gallery in Phases 5 & 6."
    />
  );
}
