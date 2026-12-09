import type { ReactNode } from "react";

type Kind = "portrait" | "cooking" | "mentoring" | "travelling" | "psychology" | "creativity" | "generic";

const icons: Record<Kind, ReactNode> = {
  portrait: (
    <text x="50" y="58" textAnchor="middle" fontFamily="var(--font-playfair), Georgia, serif" fontSize="26" fill="currentColor">GP</text>
  ),
  cooking: <path d="M32 58h36M36 58c0-10 6-18 14-18s14 8 14 18M50 40v-4M42 34c0-4 4-4 4-8M54 34c0-4 4-4 4-8" />,
  mentoring: <path d="M30 62V42l20-8 20 8v20M40 62V50h20v12M50 34v-6l10-4" />,
  travelling: <path d="M28 60l10-18 8 10 8-16 18 24zM62 32a4 4 0 1 0 0.1 0" />,
  psychology: <path d="M50 30c-10 0-16 7-16 15 0 5 3 8 3 12v5h16v-4c8 0 12-5 12-11 0-10-6-17-15-17zM46 45h8M50 41v8" />,
  creativity: <path d="M36 64l4-12 22-22 8 8-22 22zM58 34l8 8M36 64l12-4" />,
  generic: <path d="M30 60l12-14 8 8 10-12 12 18zM40 38a4 4 0 1 0 .1 0" />,
};

/**
 * Tasteful designed illustration used wherever no real photo has been uploaded yet.
 * It is never a fake photo. Admin pages flag these as "placeholder in use".
 */
export function Placeholder({
  kind = "generic",
  label,
  className = "",
}: {
  kind?: Kind | string;
  label?: string;
  className?: string;
}) {
  const k = (kind in icons ? kind : "generic") as Kind;
  return (
    <div
      role="img"
      aria-label={label ?? "Illustration"}
      className={`relative flex items-center justify-center overflow-hidden bg-muted text-accent ${className}`}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-[0.35]" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.6" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#dots)" />
      </svg>
      <svg aria-hidden viewBox="0 0 100 100" className="relative h-1/2 w-1/2 max-h-40 max-w-40">
        <circle cx="50" cy="50" r="38" fill="var(--card)" stroke="currentColor" strokeOpacity="0.3" />
        <g fill={k === "portrait" ? "currentColor" : "none"} stroke={k === "portrait" ? "none" : "currentColor"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {icons[k]}
        </g>
      </svg>
    </div>
  );
}
