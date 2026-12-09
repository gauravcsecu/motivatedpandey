"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/** Full-width kinetic text band driven by scroll position. */
export function Marquee({ text, tone = "ink" }: { text: string; tone?: "ink" | "accent" }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["5%", "-35%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-35%", "5%"]);
  const line = Array.from({ length: 8 }, () => `${text} ✦ `).join("");
  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden py-10">
      <div className={`-rotate-2 py-4 ${tone === "accent" ? "bg-accent text-ink" : "bg-ink text-bg"}`}>
        <motion.p style={{ x: x1 }} className="whitespace-nowrap font-serif text-[11vw] uppercase leading-none md:text-[6vw]">{line}</motion.p>
      </div>
      <div className="mt-2 rotate-1 border-y border-line py-2">
        <motion.p style={{ x: x2 }} className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.35em] text-ink-soft">{line}</motion.p>
      </div>
    </div>
  );
}
