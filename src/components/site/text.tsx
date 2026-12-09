/** Renders plain text with blank-line-separated paragraphs. React escapes everything (XSS-safe). */
export function Paragraphs({ text, className = "" }: { text: string | null | undefined; className?: string }) {
  if (!text) return null;
  const parts = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={`space-y-4 ${className}`}>
      {parts.map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

/** Settings lookup with a safe fallback so the UI never shows an empty label. */
export function t(settings: Record<string, string>, key: string, fallback = ""): string {
  const v = settings[key];
  return v && v.trim() ? v : fallback;
}
