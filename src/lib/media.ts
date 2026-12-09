import { SUPABASE_URL } from "@/lib/env";
import type { Media } from "@/lib/types";

export function mediaUrl(m: Media | null | undefined): string | null {
  if (!m) return null;
  if (m.storage_path) return `${SUPABASE_URL}/storage/v1/object/public/media/${m.storage_path}`;
  return m.public_url ?? null;
}

export function focalPosition(m: Media | null | undefined): string {
  if (!m) return "50% 50%";
  return `${m.focal_x ?? 50}% ${m.focal_y ?? 50}%`;
}

export const MEDIA_COLUMNS = "id,storage_path,public_url,alt_text,caption,width,height,focal_x,focal_y,is_placeholder";
