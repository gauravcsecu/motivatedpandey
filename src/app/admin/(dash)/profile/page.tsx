import { SingleRecordEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { getMediaOptions, PageHeader } from "@/lib/admin-data";

export default async function ProfilePage() {
  const { supabase } = await requireAdmin();
  const [{ data }, media] = await Promise.all([
    supabase.from("profiles").select("*").eq("is_primary", true).maybeSingle(),
    getMediaOptions(supabase),
  ]);
  return (
    <>
      <PageHeader title="Profile" description="Name, tagline, introduction and profile photo used in the homepage hero." />
      {data ? <SingleRecordEditor table="profiles" row={data} media={media} /> : <p>No profile row found.</p>}
    </>
  );
}
