import Image from "next/image";
import { focalPosition, mediaUrl } from "@/lib/media";
import type { Media } from "@/lib/types";
import { Placeholder } from "./placeholder";

/** Shows an uploaded image, or a designed placeholder if none is set. Never stretches (object-cover + focal point). */
export function MediaImage({
  media,
  fallbackKind = "generic",
  fallbackLabel,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
}: {
  media: Media | null | undefined;
  fallbackKind?: string;
  fallbackLabel?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = mediaUrl(media);
  if (!media || !src) return <Placeholder kind={fallbackKind} label={fallbackLabel} className={className} />;
  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      <Image
        src={src}
        alt={media.alt_text || ""}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        style={{ objectPosition: focalPosition(media) }}
      />
    </div>
  );
}
