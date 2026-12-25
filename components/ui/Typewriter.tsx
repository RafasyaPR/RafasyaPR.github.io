"use client";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

export function Typewriter({ text, speed = 30 }: { text: string; speed?: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) { setN(text.length); return; }
    if (n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), speed);
    return () => clearTimeout(t);
  }, [n, text, speed, reduce]);
  return <span className="cursor" aria-label={text}>{text.slice(0, n)}</span>;
}
