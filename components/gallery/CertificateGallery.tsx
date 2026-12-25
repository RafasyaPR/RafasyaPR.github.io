"use client";

import { useMemo } from "react";
import type { Item } from "@/data/portfolio";
import ArcGallery from "./ArcGallery";

export default function CertificateGallery({ items }: { items: Item[] }) {
  const cards = useMemo(
    () => items.map((it) => ({
      image: it.image || undefined,
      text: it.title,
      subtitle: [it.issuer, it.date].filter(Boolean).join(" · "),
    })),
    [items]
  );

  return (
    <ArcGallery
      items={items}
      cards={cards}
      bend={3}
      showPending
      ariaLabel="Certificate circular gallery"
      caption={`${items.length} CERTIFICATES · DRAG OR SHIFT+SCROLL · CLICK CARD TO PREVIEW`}
    />
  );
}
