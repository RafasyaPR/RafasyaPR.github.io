"use client";
import { useState } from "react";
import { ChevronDown, Code2, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { skills, type Skill } from "@/data/portfolio";

// Ukuran diagram (px). CARD dan GAP harus sama dengan class h-24 dan gap-4.
const CARD = 96, GAP = 16, MID = 200, NODE = 120, NODE_H = 128;

// Garis dari kartu (x=0) ke node di tengah, dengan sudut melengkung.
function branches(count: number, height: number) {
  const center = height / 2;
  const nodeH = Math.min(NODE_H, height);
  // Kolom yang kartunya lebih sedikit ditaruh di tengah secara vertikal.
  const top = (height - (count * (CARD + GAP) - GAP)) / 2;
  const ys = Array.from({ length: count }, (_, i) => top + i * (CARD + GAP) + CARD / 2);
  // Kartu yang paling jauh dari tengah berbelok paling dekat ke node, supaya garis tidak bersilangan.
  const dists = Array.from(new Set(ys.map((y) => Math.round(Math.abs(y - center))))).sort((a, b) => a - b);
  const end = (MID - NODE) / 2;
  return ys.map((y, i) => {
    const ty = center - nodeH / 2 + (nodeH * (i + 1)) / (count + 1);
    const lane = 14 + (dists.length > 1 ? (dists.indexOf(Math.round(Math.abs(y - center))) / (dists.length - 1)) * 14 : 7);
    const d = ty - y, r = Math.min(10, Math.abs(d) / 2), s = Math.sign(d);
    return r < 1
      ? `M0 ${y} L${end} ${ty}`
      : `M0 ${y} H${lane - r} Q${lane} ${y} ${lane} ${y + s * r} V${ty - s * r} Q${lane} ${ty} ${lane + r} ${ty} H${end}`;
  });
}

// Dua huruf untuk ikon, mis. "Basic Video Editing" -> "VE".
function initials(name: string) {
  const w = name.replace(/^Basic /, "").split(/[^A-Za-z0-9]+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0]?.slice(0, 2) ?? "").toUpperCase();
}

function Card({ s, delay }: { s: Skill; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="panel h-24 flex items-center gap-4 border rule rounded-xl px-4 hover:border-tva-orange transition-colors">
      <span aria-hidden="true" className="shrink-0 w-12 h-12 flex items-center justify-center rounded-lg border rule bg-tva-brown font-serif text-lg font-bold text-tva-orange overflow-hidden">
        {s.icon
          ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.icon} alt="" className="w-7 h-7 object-contain" />
          : initials(s.name)}
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-lg font-semibold leading-tight line-clamp-2">{s.name}</span>
        {s.desc && <span className="block font-mono text-xs text-tva-muted mt-1 truncate">{s.desc}</span>}
      </span>
    </motion.li>
  );
}

function Wires({ count, height, flip }: { count: number; height: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${MID} 0) scale(-1 1)` : undefined}>
      {branches(count, height).map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="none" stroke="#D8894C" strokeWidth={2} strokeDasharray={1}
          className="skill-wire" style={{ animationDelay: `${i * 0.08}s` }} />
      ))}
    </g>
  );
}

function Node({ title, Icon }: { title: string; Icon: typeof Code2 }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 text-center border border-tva-orange rounded-2xl bg-tva-char shadow-[0_0_40px_rgba(216,137,76,.3)]"
      style={{ width: NODE, height: NODE_H }}>
      <Icon size={24} aria-hidden="true" className="text-tva-orange" />
      <span className="font-serif font-bold uppercase tracking-widest leading-tight px-2">{title}</span>
    </div>
  );
}

function Tree({ title, items, Icon }: { title: string; items: Skill[]; Icon: typeof Code2 }) {
  const half = Math.ceil(items.length / 2);
  const left = items.slice(0, half), right = items.slice(half);
  const height = Math.max(half * (CARD + GAP) - GAP, NODE_H);
  const column = "flex flex-col justify-center gap-4";
  return (
    <>
      {/* Layar lebar: cabang kiri dan kanan */}
      <div className="hidden md:grid items-start py-8" style={{ gridTemplateColumns: `1fr ${MID}px 1fr` }}>
        <ul className={column} style={{ height }}>{left.map((s, i) => <Card key={i} s={s} delay={i * 0.08} />)}</ul>
        <div className="relative flex items-center justify-center" style={{ height }}>
          <svg width={MID} height={height} className="absolute inset-0" aria-hidden="true">
            <Wires count={left.length} height={height} />
            {right.length > 0 && <Wires count={right.length} height={height} flip />}
          </svg>
          <div className="relative"><Node title={title} Icon={Icon} /></div>
        </div>
        <ul className={column} style={{ height }}>{right.map((s, i) => <Card key={i} s={s} delay={i * 0.08} />)}</ul>
      </div>
      {/* HP: satu batang di kiri */}
      <div className="md:hidden py-6">
        <div className="flex justify-center"><Node title={title} Icon={Icon} /></div>
        <div className="mx-auto h-6 w-0.5 bg-tva-orange" />
        <div className="h-0.5 ml-2 w-[calc(50%-0.5rem)] bg-tva-orange" />
        <ul className="ml-2 pt-4">
          {items.map((s, i) => (
            <div key={i} className="relative pl-6 pb-4 last:pb-0">
              <span aria-hidden="true" className={`absolute left-0 w-0.5 bg-tva-orange -top-4 ${i === items.length - 1 ? "h-16" : "bottom-0"}`} />
              <span aria-hidden="true" className="absolute left-0 top-12 h-0.5 w-6 bg-tva-orange" />
              <Card s={s} delay={i * 0.08} />
            </div>
          ))}
        </ul>
      </div>
    </>
  );
}

export default function SkillsTable() {
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const active = skills.find((g) => g.code === open);
  return (
    <Reveal>
      <div className="grid md:grid-cols-2 gap-px bg-tva-gold/20 border rule">
        {skills.map((g) => {
          const isOpen = open === g.code;
          return (
            <button key={g.code} type="button" onClick={() => setOpen(isOpen ? null : g.code)} aria-expanded={isOpen} aria-controls="skill-tree"
              className={`flex items-center justify-between gap-4 p-6 text-left transition-colors hover:bg-tva-brown ${isOpen ? "bg-tva-brown" : "bg-tva-char"}`}>
              <span>
                <span className="label block">{g.code}</span>
                <span className="block font-serif text-2xl mt-1">{g.category}</span>
              </span>
              <ChevronDown size={22} aria-hidden="true" className={`shrink-0 text-tva-orange transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
          );
        })}
      </div>
      <div id="skill-tree">
        <AnimatePresence mode="wait" initial={false}>
          {active && (
            <motion.div key={active.code} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
              <Tree title={active.category} items={active.items} Icon={active.code.startsWith("HS") ? Code2 : Users} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
}
