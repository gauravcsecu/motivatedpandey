import { CollectionEditor } from "@/components/admin/collection-editor";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function SkillsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("skill_categories").select("*, skills(*)").order("position");
  const cats = data ?? [];
  const extras = Object.fromEntries(cats.map((c) => [c.id, (
    <div key={c.id}>
      <h3 className="mb-3 font-medium">Skills in {c.name}</h3>
      <CollectionEditor table="skills" scopeValue={c.id} addLabel="Add skill"
        rows={[...(c.skills ?? [])].sort((a: { position: number }, b: { position: number }) => a.position - b.position)} />
    </div>
  )]));
  return (
    <>
      <PageHeader title="Skills" description="Categories and skills. Describe your experience in words; there are deliberately no percentage bars." />
      <CollectionEditor table="skill_categories" rows={cats.map((c) => { const { skills: _skills, ...rest } = c; void _skills; return rest; })} extras={extras} addLabel="Add category" />
    </>
  );
}
