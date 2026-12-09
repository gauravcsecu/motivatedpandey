import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function NavigationPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("navigation_items").select("*").order("position");
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Navigation" description="Menu links in the header and footer." />
      <h2 className="mb-3 font-serif text-2xl">Header menu</h2>
      <CollectionEditor table="navigation_items" scopeValue="header" rows={rows.filter((r) => r.location === "header")} addLabel="Add header link" />
      <h2 className="mb-3 mt-10 font-serif text-2xl">Footer links</h2>
      <CollectionEditor table="navigation_items" scopeValue="footer" rows={rows.filter((r) => r.location === "footer")} addLabel="Add footer link" />
    </>
  );
}
