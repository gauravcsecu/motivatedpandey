import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { getMediaOptions, PageHeader } from "@/lib/admin-data";

const BLOCK_SECTIONS = new Set(["story_blocks", "quick_links", "scroll_story"]);

export default async function PageEditor({ params }: PageProps<"/admin/pages/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: page }, { data: sections }, media] = await Promise.all([
    supabase.from("pages").select("*").eq("id", id).maybeSingle(),
    supabase.from("page_sections").select("*, blocks:content_blocks(*)").eq("page_id", id).order("position"),
    getMediaOptions(supabase),
  ]);
  if (!page) notFound();
  const rows = (sections ?? []).map((s) => { const { blocks: _blocks, ...rest } = s; void _blocks; return rest; });
  const extras = Object.fromEntries((sections ?? []).filter((s) => BLOCK_SECTIONS.has(s.section_type)).map((s) => [s.id, (
    <div key={s.id}>
      <h3 className="mb-3 font-medium">Blocks inside this section</h3>
      <CollectionEditor table="content_blocks" scopeValue={s.id} media={media} addLabel="Add block"
        rows={[...(s.blocks ?? [])].sort((a: { position: number }, b: { position: number }) => a.position - b.position)} />
    </div>
  )]));
  const href = page.slug === "home" ? "/" : `/${page.slug}`;
  return (
    <>
      <Link href="/admin/pages" className="text-sm text-ink-soft hover:text-accent">← All pages</Link>
      <PageHeader title={page.title} description={`Sections appear on ${href} in this order. Hidden sections are kept but not shown.`} />
      <p className="-mt-4 mb-6"><a href={href} target="_blank" className="link-accent text-sm">Open page in a new tab ↗</a></p>
      <CollectionEditor table="page_sections" rows={rows} scopeValue={page.id} media={media} extras={extras} addLabel="Add section" titleFallback="(no heading)" />
    </>
  );
}
