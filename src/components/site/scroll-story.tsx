"use client";

import Image from "next/image";
import Link from "next/link";
import {
  motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

export type Scene = {
  id: string;
  motion: "stand" | "fall" | "lie" | "recline" | "sit" | "spin_sit" | "peek" | "slide";
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  band: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  image: { url: string; alt: string; width: number; height: number } | null;
};

/* ---------------------------------------------------------------------------
   Motion presets. Keyframes use LOCAL progress t (0 → 1) inside the scene.
   y is in % of the figure's own height, x in vw, rotate in degrees.
   Rotation pivots at the feet, so "fall" tips the figure onto the band.
--------------------------------------------------------------------------- */
type Track = { t: number[]; v: (number | string)[] };
type Preset = {
  rotate: Track; y: Track; x: Track; scale: Track;
  /** Overrides for narrow screens, where a lying figure needs to shrink and shift to fit. */
  xMobile?: Track; scaleMobile?: Track;
  behindBand?: boolean;
  /** Show the photo as a framed print (for photos that keep their own background). */
  framed?: boolean;
};

// Lying on the band: the cutout is ~half as wide as tall, so lift it by about a quarter of
// its height (minus a little so it sinks into the band) to rest ON the ground, not under it.
const LYING_Y = -13;
const PRESETS: Record<Scene["motion"], Preset> = {
  stand: {
    rotate: { t: [0, 1], v: [0, 0] },
    y: { t: [0, 1], v: [0, -2] },
    x: { t: [0, 1], v: [0, 0] },
    scale: { t: [0, 1], v: [1, 1.03] },
  },
  fall: {
    rotate: { t: [0, 0.2, 0.55, 0.66, 0.76, 1], v: [0, -10, -90, -82, -90, -90] },
    y: { t: [0, 0.2, 0.55, 0.66, 0.76, 1], v: [0, -4, LYING_Y, LYING_Y - 5, LYING_Y, LYING_Y] },
    x: { t: [0, 0.55, 1], v: [0, 12, 12] },
    scale: { t: [0, 0.55, 1], v: [1, 0.8, 0.8] },
    xMobile: { t: [0, 0.55, 1], v: [0, 36, 36] },
    scaleMobile: { t: [0, 0.55, 1], v: [1, 0.7, 0.7] },
  },
  lie: {
    rotate: { t: [0, 0.5, 1], v: [-90, -87, -90] },
    y: { t: [0, 1], v: [LYING_Y, LYING_Y] },
    x: { t: [0, 1], v: [12, 12] },
    scale: { t: [0, 1], v: [0.8, 0.8] },
    xMobile: { t: [0, 1], v: [36, 36] },
    scaleMobile: { t: [0, 1], v: [0.7, 0.7] },
  },
  // A real lying-down photo (landscape cutout): no rotation, it settles onto the band.
  recline: {
    rotate: { t: [0, 0.3, 1], v: [0, 0, 0] },
    y: { t: [0, 0.25, 0.4, 1], v: [-6, 3, 1, 1] },
    x: { t: [0, 0.3, 1], v: [4, 0, -2] },
    scale: { t: [0, 1], v: [0.62, 0.62] },
    scaleMobile: { t: [0, 1], v: [0.42, 0.42] },
  },
  // A full photo (keeps its own background, e.g. a chair) shown as a framed print that spins in.
  sit: {
    rotate: { t: [0, 0.35, 0.45, 1], v: [-14, 3, 0, -1.5] },
    y: { t: [0, 0.35, 1], v: [-60, -6, -8] },
    x: { t: [0, 1], v: [0, 0] },
    scale: { t: [0, 0.35, 1], v: [0.7, 0.82, 0.82] },
    scaleMobile: { t: [0, 0.35, 1], v: [0.6, 0.74, 0.74] },
    framed: true,
  },
  spin_sit: {
    rotate: { t: [0, 0.6, 1], v: [0, 360, 360] },
    y: { t: [0, 0.6, 1], v: [-45, 0, 0] },
    x: { t: [0, 1], v: [0, 0] },
    scale: { t: [0, 0.6, 1], v: [1.15, 0.9, 0.9] },
  },
  peek: {
    rotate: { t: [0, 0.3, 0.45, 0.6, 1], v: [6, -5, 3, 0, 0] },
    y: { t: [0, 0.35, 0.5, 1], v: [80, 14, 18, 16] },
    x: { t: [0, 1], v: [0, 0] },
    scale: { t: [0, 1], v: [1, 1] },
    behindBand: true,
  },
  slide: {
    rotate: { t: [0, 0.4, 0.5, 1], v: [12, -3, 0, 0] },
    y: { t: [0, 1], v: [0, 0] },
    x: { t: [0, 0.4, 1], v: [70, 0, 0] },
    scale: { t: [0, 1], v: [1, 1] },
  },
};

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return mobile;
}

function useLocal(p: MotionValue<number>, a: number, b: number, track: Track, unit = "") {
  const at = track.t.map((t) => a + t * (b - a));
  return useTransform(p, at, track.v.map((v) => (typeof v === "number" && unit ? `${v}${unit}` : v)) as never, { clamp: true });
}

function Figure({ scene, p, a, b, first, last, prevSame }: {
  scene: Scene; p: MotionValue<number>; a: number; b: number; first: boolean; last: boolean; prevSame: boolean;
}) {
  const preset = PRESETS[scene.motion] ?? PRESETS.stand;
  const seg = b - a;
  const rotate = useLocal(p, a, b, preset.rotate);
  const y = useLocal(p, a, b, preset.y, "%");
  const mobile = useIsMobile();
  const x = useLocal(p, a, b, (mobile && preset.xMobile) || preset.x, "vw");
  const scale = useLocal(p, a, b, (mobile && preset.scaleMobile) || preset.scale);
  // Cross-fade: quick when the pose continues seamlessly from the previous scene.
  const fadeIn = prevSame ? 0.02 : 0.1;
  const fin: number[] = first ? [0] : [a - fadeIn * seg, a + 0.02 * seg];
  const fout: number[] = last ? [1] : [b - 0.02 * seg, Math.min(1, b + 0.06 * seg)];
  const opacity = useTransform(p, [...fin, ...fout], [...(first ? [1] : [0, 1]), ...(last ? [1] : [1, 0])]);
  if (!scene.image) return null;
  return (
    <motion.div
      aria-hidden={!first}
      className={`pointer-events-none absolute bottom-[var(--ground)] left-1/2 h-[var(--fig-h)] -translate-x-1/2 md:left-[62%] ${preset.behindBand ? "z-[15]" : "z-20"}`}
      style={{ opacity, x, y, rotate, scale, transformOrigin: "50% 100%" }}
    >
      <Image
        src={scene.image.url}
        alt={first ? scene.image.alt : ""}
        width={scene.image.width}
        height={scene.image.height}
        priority={first}
        sizes="(min-width: 768px) 40vw, 80vw"
        className={preset.framed
          ? "h-full w-auto max-w-none select-none rounded-[1.75rem] border-[6px] border-white object-cover shadow-[0_30px_60px_-12px_rgba(36,36,36,0.45)]"
          : "h-full w-auto max-w-none select-none drop-shadow-[0_24px_30px_rgba(36,36,36,0.25)]"}
        draggable={false}
      />
    </motion.div>
  );
}

function SceneText({ scene, p, a, b, first, last, active }: {
  scene: Scene; p: MotionValue<number>; a: number; b: number; first: boolean; last: boolean; active: boolean;
}) {
  const seg = b - a;
  const tin: number[] = first ? [0] : [a + 0.02 * seg, a + 0.16 * seg];
  const tout: number[] = last ? [1] : [b - 0.18 * seg, b - 0.04 * seg];
  const opacity = useTransform(p, [...tin, ...tout], [...(first ? [1] : [0, 1]), ...(last ? [1] : [1, 0])]);
  const y = useTransform(p, [a, a + 0.16 * seg, b - 0.18 * seg, b], first ? [0, 0, 0, -40] : [40, 0, 0, -40]);
  const Heading = first ? "h1" : "h2";
  return (
    <motion.div
      style={{ opacity, y }}
      className={`absolute inset-x-5 top-[13svh] z-40 mx-auto max-w-xl text-center md:inset-x-auto md:left-[7vw] md:top-[20svh] md:text-left ${active ? "" : "pointer-events-none"}`}
      aria-hidden={!active}
    >
      {scene.eyebrow && <p className="eyebrow">{scene.eyebrow}</p>}
      {scene.heading && (
        <Heading className="mt-3 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl">{scene.heading}</Heading>
      )}
      {scene.body && <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-ink-soft sm:text-lg md:mx-0">{scene.body}</p>}
      {scene.ctaLabel && scene.ctaHref && (
        <Link href={scene.ctaHref} tabIndex={active ? 0 : -1} className="btn-primary mt-6">
          {scene.ctaLabel} <span aria-hidden>→</span>
        </Link>
      )}
    </motion.div>
  );
}

function bandText(text: string | null, times = 6) {
  const t = (text || "").trim();
  if (!t) return "";
  return Array.from({ length: times }, () => `${t} ✦ `).join("");
}

function Bands({ p, text }: { p: MotionValue<number>; text: string | null }) {
  const xBack = useTransform(p, [0, 1], ["0%", "-45%"]);
  const xFront = useTransform(p, [0, 1], ["-40%", "0%"]);
  const xThin = useTransform(p, [0, 1], ["0%", "-60%"]);
  const content = bandText(text);
  return (
    <>
      {/* back band: outlined, behind the figure */}
      <div aria-hidden className="absolute inset-x-0 bottom-[calc(var(--ground)+2svh)] z-10 overflow-hidden">
        <motion.p key={`b-${text}`} style={{ x: xBack }}
          className="band-in whitespace-nowrap font-serif text-[17vw] uppercase leading-none tracking-tight text-transparent [-webkit-text-stroke:1.5px_var(--accent)] md:text-[10vw]">
          {content}
        </motion.p>
      </div>
      {/* front band: the "ground" he stands on */}
      <div aria-hidden className="absolute inset-x-[-5vw] bottom-0 z-30 h-[var(--ground)] origin-left -rotate-1 bg-ink">
        <div className="overflow-hidden border-b border-white/10 py-[1.6svh]">
          <motion.p key={`f-${text}`} style={{ x: xFront }}
            className="band-in whitespace-nowrap font-serif text-[9vw] uppercase leading-none text-bg md:text-[5.5vw]">
            {content}
          </motion.p>
        </div>
        <div className="overflow-hidden bg-accent py-[0.9svh]">
          <motion.p style={{ x: xThin }} className="whitespace-nowrap text-[3.2vw] font-semibold uppercase tracking-[0.3em] text-ink md:text-[1.3vw]">
            {bandText(text, 10)}
          </motion.p>
        </div>
      </div>
    </>
  );
}

function StaticStory({ scenes }: { scenes: Scene[] }) {
  return (
    <section className="container-page space-y-16 py-16">
      {scenes.map((s, i) => {
        const H = i === 0 ? "h1" : "h2";
        return (
          <div key={s.id} className="grid items-center gap-8 md:grid-cols-2">
            <div>
              {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
              {s.heading && <H className="h-section mt-3">{s.heading}</H>}
              {s.body && <p className="prose-body mt-4">{s.body}</p>}
              {s.ctaLabel && s.ctaHref && <Link href={s.ctaHref} className="btn-primary mt-6">{s.ctaLabel} →</Link>}
            </div>
            {s.image && scenes.findIndex((x) => x.image?.url === s.image?.url) === i && (
              <Image src={s.image.url} alt={s.image.alt} width={s.image.width} height={s.image.height} className="mx-auto max-h-[60svh] w-auto" sizes="(min-width: 768px) 40vw, 80vw" />
            )}
          </div>
        );
      })}
    </section>
  );
}

export function ScrollStory({ scenes }: { scenes: Scene[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = Math.max(scenes.length, 1);
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n * 0.9999)));
    if (i !== active) setActive(i);
  });
  const bg = useTransform(
    scrollYProgress,
    scenes.map((_, i) => i / Math.max(n - 1, 1)),
    scenes.map((_, i) => ["#F8F7F2", "#EFEEE8", "#EBE4D8", "#F4EFE6", "#E8E2D6"][i % 5]),
  );
  const hint = useTransform(scrollYProgress, [0, 0.04], [1, 0]);

  if (reduce) return <StaticStory scenes={scenes} />;
  if (scenes.length === 0) return null;

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + total * ((i + 0.5) / n), behavior: "smooth" });
  };

  return (
    <section ref={ref} aria-label="Introduction" className="relative -mt-16" style={{ height: `${n * 120 + 40}svh` }}>
      <motion.div
        style={{ backgroundColor: bg, ["--ground" as string]: "17svh" }}
        className="sticky top-0 h-svh overflow-hidden [--fig-h:min(48svh,110vw)] md:[--fig-h:min(66svh,135vw)]"
      >
        {/* chapter number */}
        <div aria-hidden className="pointer-events-none absolute right-[4vw] top-[14svh] z-0 font-serif text-[28vw] leading-none text-ink/[0.04] md:text-[18vw]">
          {String(active + 1).padStart(2, "0")}
        </div>
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-3xl md:left-[62%]" />

        <Bands p={scrollYProgress} text={scenes[active]?.band ?? null} />

        {scenes.map((s, i) => (
          <Figure key={s.id} scene={s} p={scrollYProgress} a={i / n} b={(i + 1) / n}
            first={i === 0} last={i === n - 1} prevSame={i > 0 && scenes[i - 1].image?.url === s.image?.url} />
        ))}

        {scenes.map((s, i) => (
          <SceneText key={s.id} scene={s} p={scrollYProgress} a={i / n} b={(i + 1) / n}
            first={i === 0} last={i === n - 1} active={i === active} />
        ))}

        <nav aria-label="Story chapters" className="absolute right-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {scenes.map((s, i) => (
            <button key={s.id} type="button" onClick={() => goTo(i)} aria-label={`Go to: ${s.heading ?? `chapter ${i + 1}`}`}
              aria-current={i === active ? "step" : undefined}
              className={`h-2.5 w-2.5 rounded-full border border-ink/40 transition-all ${i === active ? "h-6 bg-accent" : "bg-transparent hover:bg-ink/30"}`} />
          ))}
        </nav>

        <motion.p style={{ opacity: hint }} aria-hidden className="absolute bottom-[calc(var(--ground)+2svh)] left-1/2 z-40 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-ink-soft md:left-[7vw] md:translate-x-0">
          Scroll <span className="inline-block animate-bounce">↓</span>
        </motion.p>
      </motion.div>
    </section>
  );
}
