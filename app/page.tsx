import Hero from "@/components/sections/Hero";
import AboutRecord from "@/components/sections/AboutRecord";
import SkillsTable from "@/components/sections/SkillsTable";
import ContactPanel from "@/components/sections/ContactPanel";
import CertificateGallery from "@/components/gallery/CertificateGallery";
import DesignGallery from "@/components/gallery/DesignGallery";
import { certificates, designs } from "@/data/portfolio";

function SectionHeading({ n, label, title }: { n: string; label: string; title: string }) {
  return <header className="shade mb-10 border-b rule pb-6">
    <p className="label">FILE {n} // {label}</p>
    <h2 className="font-serif text-4xl sm:text-5xl mt-3">{title}</h2>
  </header>;
}
export default function Home() {
  return <div className="mx-auto max-w-6xl px-5">
    <Hero />
    <section id="about" className="portfolio-section">
      <SectionHeading n="01" label="PERSONNEL PROFILE" title="About Me" />
      <AboutRecord />
    </section>

    <section id="skills" className="portfolio-section">
      <SectionHeading n="02" label="TECHNICAL ASSESSMENT" title="Skills" />
      <SkillsTable />
    </section>

    <section id="certificate" className="portfolio-section">
      <SectionHeading n="03" label="VERIFIED RECORDS" title="Certificate" />
      <CertificateGallery items={certificates} />
    </section>

    <section id="design" className="portfolio-section">
      <SectionHeading n="04" label="CREATIVE ARCHIVE" title="Design & Illustration" />
      <DesignGallery items={designs} />
    </section>

    <section id="contact" className="portfolio-section contact-section">
      <SectionHeading n="05" label="COMMUNICATION TERMINAL" title="Contact" />
      <ContactPanel />
    </section>
  </div>;
}
