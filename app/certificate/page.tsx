import PageShell from "@/components/layout/PageShell";
import CertificateGallery from "@/components/gallery/CertificateGallery";
import { certificates } from "@/data/portfolio";
export const metadata = { title: "Certificate" };
export default function Certificate() {
  return <PageShell n="03" label="VERIFIED RECORDS" title="Certificate"><CertificateGallery items={certificates} /></PageShell>;
}
