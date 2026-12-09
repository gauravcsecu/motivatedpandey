import { MediaCard, MediaUploader } from "@/components/admin/media-manager";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

export default async function MediaPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, prof, secs, ints, achs] = await Promise.all([
    supabase.from("media_assets").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("photo_id"),
    supabase.from("page_sections").select("image_id, heading, section_type").not("image_id", "is", null),
    supabase.from("interests").select("image_id, title").not("image_id", "is", null),
    supabase.from("achievements").select("image_id, title").not("image_id", "is", null),
  ]);
  const usage = new Map<string, string[]>();
  const add = (id: string | null, where: string) => id && usage.set(id, [...(usage.get(id) ?? []), where]);
  prof.data?.forEach((p) => add(p.photo_id, "Profile photo"));
  secs.data?.forEach((s) => add(s.image_id, `Section: ${s.heading || s.section_type}`));
  ints.data?.forEach((i) => add(i.image_id, `Human side: ${i.title}`));
  achs.data?.forEach((a) => add(a.image_id, `Achievement: ${a.title}`));

  const items = ((data ?? []) as Media[]).map((m) => ({ ...m, url: mediaUrl(m), used: usage.get(m.id) ?? [] }));
  return (
    <>
      <PageHeader title="Media library" description="Upload photos, then pick them in Profile, Pages, Career or Human side. Anything without a photo shows a designed placeholder illustration, never a fake photo." />
      <MediaUploader />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => <MediaCard key={m.id} item={m} />)}
      </ul>
      {items.length === 0 && <p className="mt-6 text-sm text-ink-soft">No photos yet.</p>}
    </>
  );
}
