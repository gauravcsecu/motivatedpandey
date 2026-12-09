import Link from "next/link";
import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function PagesList() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("pages").select("*").order("created_at");
  const rows = data ?? [];
  const extras = Object.fromEntries(rows.map((p) => [p.id, (
    <Link key={p.id} href={`/admin/pages/${p.id}`} className="btn-primary">Edit sections of “{p.title}” →</Link>
  )]));
  return (
    <>
      <PageHeader title="Pages & sections" description="Each page is made of sections you can edit, reorder, hide or add. New pages are available at /their-slug; add them to Navigation to show them in the menu." />
      <ul className="mb-8 grid gap-3 sm:grid-cols-2">
        {rows.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/pages/${p.id}`} className="card block p-5 hover:border-accent">
              <p className="font-serif text-xl">{p.title}</p>
              <p className="text-sm text-ink-soft">/{p.slug === "home" ? "" : p.slug}{!p.visible && " · hidden"}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 font-serif text-2xl">Page settings (title, URL, SEO)</h2>
      <CollectionEditor table="pages" rows={rows} extras={extras} addLabel="Add a new page" />
    </>
  );
}
