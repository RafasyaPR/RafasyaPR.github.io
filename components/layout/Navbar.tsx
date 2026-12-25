"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import PillNav from "./PillNav";

const sections = ["about", "skills", "certificate", "design", "contact"];
const items = sections.map((id) => ({ label: id[0].toUpperCase() + id.slice(1), href: `/#${id}` }));

const theme = {
  "--pn-font": "11px",
  "--pn-x": "14px",
  "--pn-tile": "#211710",
  "--pn-tile-rim": "inset 0 0 0 1px rgba(177, 133, 99, .28)",
  "--pn-edge": "rgba(177, 133, 99, .3)",
  "--pn-rim": "rgba(238, 231, 220, .06)",
} as CSSProperties;

export default function Navbar() {
  const pathname = usePathname();
  const [section, setSection] = useState("");

  // Di homepage, menu aktif mengikuti section yang sedang dilihat.
  useEffect(() => {
    if (pathname !== "/") return;
    const update = () => {
      const line = window.innerHeight * 0.4;
      const current = sections.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= line;
      }).pop();
      setSection(current ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const active = pathname === "/" ? section : pathname.slice(1);

  return <header className="fixed top-0 inset-x-0 z-50 bg-tva-char/90 backdrop-blur border-b rule">
    <div className="mx-auto max-w-6xl px-5 h-14 flex items-center justify-between gap-4">
      <Link href="/#top" className="shrink-0 font-mono text-sm tracking-widest text-tva-orange border border-tva-orange/60 px-2 py-0.5">TVA/DB</Link>
      <div className="flex-1 min-w-0 flex justify-end">
        <PillNav
          items={items}
          activeHref={active ? `/#${active}` : ""}
          linkComponent={Link}
          ariaLabel="Primary"
          className="tva-pillnav font-mono"
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          layout="joined"
          stretch={0.65}
          barColor="rgba(20, 15, 11, .85)"
          textColor="#EEE7DC"
          highlightColor="#D8894C"
          highlightTextColor="#0D0B09"
          style={theme}
        />
      </div>
    </div>
  </header>;
}
