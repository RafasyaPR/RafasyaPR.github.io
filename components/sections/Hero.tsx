import Link from "next/link";
import { profile } from "@/data/portfolio";
import { Typewriter } from "@/components/ui/Typewriter";
import TechText from "@/components/effects/TechText";
import HeroLanyard from "./HeroLanyard";

export default function Hero() {
  return (
    <section
      id="top"
      className="hero-section relative flex min-h-screen items-center pt-28 pb-16 sm:pt-24"
    >
      <div className="shade z-10 w-full max-w-3xl">
        <p className="label flex items-center gap-3">
          <span className="dot" aria-hidden />
          TIME VARIANCE AUTHORITY // PERSONNEL DATABASE
        </p>
        <p className="mt-3 font-mono text-[11px] tracking-wider text-tva-muted">
          PERSONNEL ID: {profile.personnelId}
        </p>
        <h1 className="sr-only">HELLO, I&apos;M {profile.name}.</h1>
        <div className="mt-5 font-serif" aria-hidden="true">
          <div className="h-[100px] sm:h-[105px] text-tva-cream">
            <TechText text="HELLO, I'M" align="left" fontSize={72} fontWeight={700} dashLength={4} dashGap={2} specks={15} style={{ marginLeft: "-5%" }} />
          </div>
          <div className="h-[100px] sm:h-[105px] text-tva-orange">
            <TechText text={`${profile.name}.`} align="left" fontSize={72} fontWeight={700} dashLength={4} dashGap={2} specks={15} style={{ marginLeft: "-5%" }} />
          </div>
        </div>
        <p className="mt-6 font-mono text-[11px] leading-relaxed tracking-[.16em] text-tva-gold sm:text-xs">
          COMPUTER SCIENCE STUDENT <span className="text-tva-muted">|</span> DEVELOPER <span className="text-tva-muted">|</span> DESIGNER
        </p>
        <p className="mt-5 max-w-lg text-sm leading-7 text-tva-cream/75 sm:text-base">
          {profile.intro}
        </p>
        <p className="mt-5 min-h-5 font-mono text-[11px] tracking-wide text-tva-orange">
          <Typewriter text="> PROFILE LOADED... ACCESS GRANTED" />
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <Link
            href="#about"
            className="inline-flex min-h-10 items-center font-medium border border-tva-orange bg-tva-orange px-5 font-mono text-[10px] tracking-[.17em] text-tva-char transition-colors hover:bg-transparent hover:text-tva-orange"
          >
            EXPLORE PROFILE
          </Link>
          <span className="flex items-center gap-3 label text-[10px]">
            <span className="status-dot" aria-hidden /> SYSTEM STATUS: STABLE
          </span>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-screen -translate-x-1/2 lg:block">
        <HeroLanyard />
      </div>
    </section>
  );
}
