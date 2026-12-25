"use client";

import { useMemo } from "react";
import type { Item } from "@/data/portfolio";
import ArcGallery from "./ArcGallery";

export default function DesignGallery({ items }: { items: Item[] }) {
  const cards = useMemo(
    () => items.map((it) => ({
      image: it.image || undefined,
      text: it.title,
      subtitle: it.category,
      kicker: "DESIGN",
      record: "CREATIVE ARCHIVE",
    })),
    [items]
  );

  return (
    <ArcGallery
      items={items}
      fitImage
      cards={cards}
      bend={-3}
      ariaLabel="Design circular gallery"
      caption={`${items.length} WORKS · DRAG OR SHIFT+SCROLL · CLICK CARD TO PREVIEW`}
    />
  );
}
