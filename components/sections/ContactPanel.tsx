import { Instagram, Link2, Mail, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/portfolio";
import { instagramHref, instagramLabel, isEmail, isPhone, phoneHref } from "@/lib/utils";
import ContactForm from "./ContactForm";
import ContactPeek from "./ContactPeek";

function ContactRow({ icon, text, href }: { icon: React.ReactNode; text: string; href?: string }) {
  const cls = "inline-flex items-center gap-3 hover:text-tva-orange";
  const sameTab = href && (href.startsWith("mailto:") || href.startsWith("tel:"));
  return <li>{href ? <a href={href} target={sameTab ? undefined : "_blank"} rel="noopener noreferrer" className={cls}>{icon}{text}</a> : <span className="inline-flex items-center gap-3 text-tva-olive">{icon}{text}</span>}</li>;
}
export default function ContactPanel() {
  return (
      <div className="grid md:grid-cols-2 md:grid-rows-[auto_1fr] gap-x-10 gap-y-6">
        <Reveal className="panel border rule p-6 self-start">
          <p className="font-mono text-sm text-tva-orange mb-4">&gt; CHANNEL OPEN. AWAITING TRANSMISSION.</p>
          <ul className="space-y-3 font-mono text-sm">
            <ContactRow icon={<Mail size={16} />} text={profile.email} href={isEmail(profile.email) ? `mailto:${profile.email}` : undefined} />
            <ContactRow icon={<Phone size={16} />} text={profile.phone} href={isPhone(profile.phone) ? phoneHref(profile.phone) : undefined} />
            <ContactRow icon={<Instagram size={16} />} text={instagramLabel(profile.instagram)} href={instagramHref(profile.instagram)} />
            {profile.others.map((o) => <ContactRow key={o.label} icon={<Link2 size={16} />} text={o.label} href={o.href} />)}
          </ul>
        </Reveal>
        <Reveal delay={.1} className="md:col-start-2 md:row-start-1 md:row-span-2 md:pb-16"><ContactForm /></Reveal>
        {/* Foto: di samping form, alasnya menempel di garis footer */}
        <ContactPeek />
      </div>
  );
}
