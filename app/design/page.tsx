import PageShell from "@/components/layout/PageShell";
import DesignGallery from "@/components/gallery/DesignGallery";
import { designs } from "@/data/portfolio";
export const metadata = { title: "Design & Illustration" };
export default function Design() {
  return <PageShell n="04" label="CREATIVE ARCHIVE" title="Design & Illustration"><DesignGallery items={designs} /></PageShell>;
}
