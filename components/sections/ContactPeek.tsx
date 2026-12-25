"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

let hasAppeared = false; // animate only on the first visit to Contact (resets on reload)

/** Photo beside the contact form that rises from behind the footer line. */
export default function ContactPeek() {
  const reduce = useReducedMotion();
  const [skip] = useState(() => hasAppeared);

  return (
    <motion.div
      className="flex min-w-0 items-end justify-center self-end overflow-hidden md:col-start-1 md:row-start-2"
      initial={skip || reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      onViewportEnter={() => { hasAppeared = true; }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <motion.img
        src="/contact-peek.webp"
        alt="Rafasya making a heart with both hands"
        width={720}
        height={724}
        className="block h-auto w-64 max-w-full sm:w-80"
        variants={{ hidden: { y: "100%" }, shown: { y: 0 } }}
        transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.15 }}
      />
    </motion.div>
  );
}
