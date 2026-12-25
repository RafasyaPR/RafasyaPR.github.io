"use client";

import { useEffect, useRef, useState } from "react";

const LOAD_MS = 2400; // lama loading minimal
const MAX_MS = 6000; // batas tunggu kalau aset lambat
const WARP_MS = 2200; // lama animasi masuk
const THREADS = 90;

/** Intro: layar loading, lalu terbang menembus pusaran benang timeline. */
export function Boot() {
  const [show, setShow] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef(false);

  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("tva-booted"); } catch {}
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (seen || !canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShow(false);
      return;
    }

    let w = 0, h = 0, raf = 0;
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * d; canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    document.documentElement.style.overflow = "hidden";

    const threads = Array.from({ length: THREADS }, (_, i) => ({
      a: (i / THREADS) * Math.PI * 2,
      wave: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random(),
      color: ["#f97316", "#d8894c", "#ffcf8a"][i % 3],
    }));

    const start = performance.now();
    let last = start, travel = 0, warpStart = 0;

    const finish = () => {
      try { sessionStorage.setItem("tva-booted", "1"); } catch {}
      setShow(false);
    };

    const frame = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(now - last, 50) / 1000;
      last = now;

      const ready = document.readyState === "complete" || elapsed > MAX_MS;
      const pct = Math.min(elapsed / LOAD_MS, ready ? 1 : 0.9);
      if (!warpStart && pct >= 1) warpStart = now;
      const k = warpStart ? Math.min((now - warpStart) / WARP_MS, 1) : 0;
      const boost = k * k * k;
      travel += dt * (0.12 + boost * 2.4);

      // jejak gerak: frame lama dipudarkan, bukan dihapus
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(8,7,6,${0.35 - boost * 0.22})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      const cx = w / 2, cy = h / 2;
      const base = Math.min(w, h) * 0.09 * (1 + boost * 5);
      for (const t of threads) {
        ctx.beginPath();
        for (let s = 0; s <= 36; s++) {
          const z = s / 36; // 0 = pusat, 1 = tepi layar
          const r = base + Math.pow(z, 2.1) * Math.hypot(w, h) * 0.65;
          const a = t.a + (1 - z) * 2.6 + travel * 0.9 +
            Math.sin(z * 9 - travel * 6 * t.speed + t.wave) * 0.09;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (s) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = t.color;
        ctx.globalAlpha = 0.22 + boost * 0.4;
        ctx.lineWidth = 1 + boost * 2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // cincin cahaya di pusat
      const glow = ctx.createRadialGradient(cx, cy, base * 0.4, cx, cy, base * 1.8);
      glow.addColorStop(0, "rgba(255,190,110,0)");
      glow.addColorStop(0.45, `rgba(255,190,110,${0.18 + boost * 0.5})`);
      glow.addColorStop(1, "rgba(249,115,22,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // kilatan di akhir
      if (k > 0.72) {
        ctx.fillStyle = `rgba(255,232,200,${(k - 0.72) / 0.28})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (textRef.current) textRef.current.textContent = `Loading timeline ${Math.round(pct * 100)}%`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${pct})`;
      if (hudRef.current) hudRef.current.style.opacity = String(Math.max(1 - k * 3, 0));

      if (skipRef.current) return finish();
      if (k >= 1) {
        // kilatan memudar dan web muncul
        const root = rootRef.current;
        if (!root) return finish();
        root.style.transition = "opacity .7s ease-out";
        root.style.opacity = "0";
        root.style.pointerEvents = "none";
        timer = window.setTimeout(finish, 700);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    let timer = 0;
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("resize", resize);
      document.documentElement.style.overflow = "";
    };
  }, []);

  // lepas kunci scroll setelah intro selesai
  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  if (!show) return null;
  return (
    <div ref={rootRef} className="fixed inset-0 z-[70]" style={{ background: "#080706" }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div ref={hudRef} className="absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-3 font-mono text-xs text-tva-cream">
        <p ref={textRef} role="status">Loading timeline 0%</p>
        <div className="h-0.5 w-56 bg-tva-cream/15">
          <div ref={barRef} className="h-full origin-left bg-tva-orange" style={{ transform: "scaleX(0)" }} />
        </div>
        <button onClick={() => { skipRef.current = true; }} className="min-h-9 px-3 text-tva-cream/60 hover:text-tva-orange">Skip intro</button>
      </div>
    </div>
  );
}
