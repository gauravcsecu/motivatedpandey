import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { getMediaOptions, PageHeader } from "@/lib/admin-data";

export default async function HumanSideAdmin() {
  const { supabase } = await requireAdmin();
  const [{ data }, media] = await Promise.all([
    supabase.from("interests").select("*").order("position"),
    getMediaOptions(supabase),
  ]);
  return (
    <>
      <PageHeader title="Human side" description="Cooking, mentoring, travelling and more. Each has its own page at /human-side/slug. Posts per section arrive with the blog in the next phase." />
      <CollectionEditor table="interests" rows={data ?? []} media={media} addLabel="Add section" />
    </>
  );
}
