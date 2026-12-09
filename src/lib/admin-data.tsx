import "server-only";
import { mediaUrl } from "@/lib/media";
import type { MediaOption } from "@/components/admin/collection-editor";
import type { Media } from "@/lib/types";
import type { createSessionClient } from "@/lib/supabase/server";

type DB = Awaited<ReturnType<typeof createSessionClient>>;

export async function getMediaOptions(db: DB): Promise<MediaOption[]> {
  const { data } = await db.from("media_assets").select("*").order("created_at", { ascending: false });
  return ((data ?? []) as Media[]).map((m) => ({ id: m.id, label: m.alt_text || m.caption || m.id.slice(0, 8), url: mediaUrl(m) }));
}

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8">
      <h1 className="font-serif text-3xl sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-ink-soft">{description}</p>}
    </header>
  );
}
