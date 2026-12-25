"use client";

import { usePathname } from "next/navigation";
import { profile } from "@/data/portfolio";

export default function Footer() {
  const pathname = usePathname();
  const hasContact = pathname === "/" || pathname === "/contact"; // pages that end with Contact

  return (
    <>
      <footer className={`border-t rule bg-tva-char/90 ${hasContact ? "" : "mt-20"}`}>
        <div className="mx-auto max-w-6xl px-5 py-8 flex flex-col sm:flex-row gap-3 justify-between font-mono text-xs text-tva-cream/70">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <p className="flex items-center gap-2"><span className="dot" aria-hidden /> ALL TIMELINES ACCOUNTED FOR.</p>
        </div>
      </footer>
    </>
  );
}
