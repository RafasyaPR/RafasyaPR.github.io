import PageShell from "@/components/layout/PageShell";
import ContactPanel from "@/components/sections/ContactPanel";

export const metadata = { title: "Contact" };

export default function Contact() {
  return (
    <PageShell n="05" label="COMMUNICATION TERMINAL" title="Contact">
      <ContactPanel />
    </PageShell>
  );
}
