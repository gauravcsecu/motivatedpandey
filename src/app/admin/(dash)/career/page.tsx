import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { getMediaOptions, PageHeader } from "@/lib/admin-data";

export default async function CareerPage() {
  const { supabase } = await requireAdmin();
  const [{ data: exp }, { data: ach }, media] = await Promise.all([
    supabase.from("experiences").select("*").order("position"),
    supabase.from("achievements").select("*").order("position"),
    getMediaOptions(supabase),
  ]);
  return (
    <>
      <PageHeader title="Career & achievements" description="Items marked “Needs review” contain unconfirmed details. Untick it once you have checked them. Never add confidential government work details." />
      <h2 className="mb-3 font-serif text-2xl">Timeline</h2>
      <CollectionEditor table="experiences" rows={exp ?? []} addLabel="Add timeline entry" />
      <h2 className="mb-3 mt-10 font-serif text-2xl">Achievements</h2>
      <p className="mb-3 text-sm text-ink-soft">Only items with status Published and Visible appear on the site.</p>
      <CollectionEditor table="achievements" rows={ach ?? []} media={media} addLabel="Add achievement" />
    </>
  );
}
