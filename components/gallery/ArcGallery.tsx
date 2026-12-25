"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import type { Item } from "@/data/portfolio";
import type { CircularGalleryItem } from "./CircularGallery";
import PreviewModal from "./PreviewModal";

// three.js is only downloaded when a gallery is rendered
const CircularGallery = dynamic(() => import("./CircularGallery"), { ssr: false });

const FONT_URL = "https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap";

interface Props {
  items: Item[];
  cards: CircularGalleryItem[];
  /** Positive: ends bend down. Negative: ends curve up. */
  bend: number;
  caption: string;
  ariaLabel: string;
  showPending?: boolean;
  fitImage?: boolean;
}

export default function ArcGallery({ items, cards, bend, caption, ariaLabel, showPending, fitImage }: Props) {
  const [selected, setSelected] = useState<Item | null>(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <>
      <div className="relative w-screen left-1/2 -translate-x-1/2 h-[380px] sm:h-[500px] md:h-[600px]">
        <CircularGallery
          items={cards}
          bend={bend}
          ariaLabel={ariaLabel}
          fontUrl={FONT_URL}
          fitImage={fitImage}
          onItemClick={(_card, index) => setSelected(items[index] ?? null)}
        />
      </div>
      <p className="mt-4 text-center font-mono text-[10px] tracking-[.22em] text-tva-olive uppercase">{caption}</p>
      <PreviewModal item={selected} showPending={showPending} onClose={close} />
    </>
  );
}