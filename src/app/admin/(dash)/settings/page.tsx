import { SettingsGroup } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

type Row = { key: string; value: string; label: string; help_text: string | null; input_type: string; group_name: string; position: number };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("*").order("group_name").order("position");
  const groups = new Map<string, Row[]>();
  for (const r of (data ?? []) as Row[]) groups.set(r.group_name, [...(groups.get(r.group_name) ?? []), r]);
  return (
    <>
      <PageHeader title="Site text & theme" description="Global labels, footer, form text, 404 page, SEO defaults and accent colour. Page headings and paragraphs are edited under Pages & sections." />
      <div className="space-y-6">
        {[...groups.entries()].map(([g, items]) => <SettingsGroup key={g} title={g} items={items} />)}
      </div>
    </>
  );
}
