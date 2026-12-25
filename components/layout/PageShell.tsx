import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
export default function PageShell({ n, label, title, children }: { n: string; label: string; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-28">
      <Link href="/" className="shade label inline-flex items-center gap-2 hover:text-tva-orange"><ArrowLeft size={14} /> Return Home</Link>
      <header className="shade mt-8 mb-12 border-b rule pb-6">
        <p className="label">FILE {n} // {label}</p>
        <h1 className="font-serif text-5xl sm:text-6xl mt-3">{title}</h1>
      </header>
      {children}
    </div>
  );
}
