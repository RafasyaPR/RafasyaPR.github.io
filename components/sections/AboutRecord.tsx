import { Reveal } from "@/components/ui/Reveal";
import { about, profile } from "@/data/portfolio";

/** `as` keeps the heading level correct: h3 on the homepage, h2 on /about. */
export default function AboutRecord({ as: H = "h3" }: { as?: "h2" | "h3" }) {
  const h = "label mb-2 mt-8";
  return (
      <Reveal className="panel border rule p-6 sm:p-8 max-w-3xl">
        <p className="font-mono text-xs text-tva-olive">{profile.personnelId}</p>
        <H className={h}>Introduction</H><p className="text-tva-cream/80">{about.summary}</p>
        <H className={h}>Education</H>
        <ul>{about.education.map((e, i) => <li key={i} className="border-b rule py-2"><span className="font-serif text-xl">{e.school}</span><span className="block font-mono text-xs text-tva-cream/70">{e.detail}</span></li>)}</ul>
        <H className={h}>Interests</H>
        <ul className="flex flex-wrap gap-2">{about.interests.map((v) => <li key={v} className="font-mono text-xs border rule px-2 py-1">{v}</li>)}</ul>
        <H className={h}>Background</H><p className="text-tva-cream/80">{about.background}</p>
        <H className={h}>Goals</H><p className="text-tva-cream/80">{about.goals}</p>
      </Reveal>
  );
}
