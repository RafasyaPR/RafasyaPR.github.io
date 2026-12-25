"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Lanyard = dynamic(() => import("@/components/effects/Lanyard"), { ssr: false });

/** Loads the 3D lanyard only on screens that show it (Tailwind `lg`). */
export default function HeroLanyard() {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (!wide) return null;
  return (
        <Lanyard frontImage="/card-front.png" backImage="/card-back.png" strapImage="/band.png"
          anchor="right" imageFit="contain" cardColor="#1a1515" finish="metallic" cornerRadius={0.2}
          size={0.45} strapWidth={0.6} metal="gold" gravity={1.05} />
  );
}
