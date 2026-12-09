import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function SocialPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("social_links").select("*").order("position");
  return (
    <>
      <PageHeader title="Social links" description="A link only appears on the site when it has a URL and Visible is ticked." />
      <CollectionEditor table="social_links" rows={data ?? []} addLabel="Add platform" />
    </>
  );
}
