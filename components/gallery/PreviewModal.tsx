"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import type { Item } from "@/data/portfolio";
import { isUrl } from "@/lib/utils";

interface Props {
  item: Item | null;
  showPending?: boolean;
  onClose: () => void;
}

export default function PreviewModal({ item, showPending = false, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const openedAt = useRef(0);
  const open = item !== null;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    openedAt.current = Date.now();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = prev; };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;

  // Portal ke body: posisi fixed tidak terpengaruh animasi/transform di parent
  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[65] bg-black/85 flex items-center justify-center p-3 sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // abaikan "klik susulan" dari tap yang baru saja membuka preview
          onClick={() => Date.now() - openedAt.current > 400 && onClose()}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            onClick={(e) => e.stopPropagation()}
            className={`relative border border-tva-orange bg-tva-char ${item.image ? "w-auto max-w-full max-h-full flex flex-col overflow-y-auto" : "w-full max-w-3xl max-h-full overflow-y-auto"
              }`}
          >
            <button
              ref={(el) => el?.focus({ preventScroll: true })}
              aria-label="Close"
              onClick={() => onClose()}
              className="absolute top-2 right-2 p-2 z-10 bg-tva-char/80 hover:text-tva-orange"
            >
              <X size={20} />
            </button>
            <div className="bg-tva-char shrink-0 flex items-center justify-center">
              {item.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.image}
                  alt={item.title}
                  className="block max-w-full max-h-[calc(100dvh-9rem)] w-auto h-auto mx-auto object-contain"
                />
              ) : (
                <div className="w-full aspect-[1.42/1] flex flex-col items-center justify-center gap-2 font-mono text-[10px] tracking-widest text-tva-olive text-center p-6">
                  <span>[IMAGE PLACEHOLDER]</span>
                  <span>ADD PATH IN data/portfolio.ts</span>
                </div>
              )}
            </div>
            <div className="p-4 border-t rule flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-tva-gold">
                  {item.category} — {item.title}
                </p>
                {(item.issuer || item.date) && (
                  <p className="font-mono text-[11px] text-tva-cream/70 mt-1">
                    {[item.issuer, item.date].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>

            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
