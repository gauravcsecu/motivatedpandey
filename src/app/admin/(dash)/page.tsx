import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function Overview() {
  const { supabase } = await requireAdmin();
  const count = async (table: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (f) q = f(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [unread, expReview, achReview, interestsNoImg, media, profile] = await Promise.all([
    count("contact_messages", (q) => q.eq("is_read", false)),
    count("experiences", (q) => q.eq("is_placeholder", true)),
    count("achievements", (q) => q.eq("is_placeholder", true)),
    count("interests", (q) => q.is("image_id", null)),
    count("media_assets"),
    supabase.from("profiles").select("photo_id").eq("is_primary", true).maybeSingle(),
  ]);

  const todo = [
    { show: !profile.data?.photo_id, text: "Upload a profile photo and choose it in Profile.", href: "/admin/profile" },
    { show: expReview > 0, text: `${expReview} career entr${expReview === 1 ? "y needs" : "ies need"} dates or details confirmed.`, href: "/admin/career" },
    { show: achReview > 0, text: `${achReview} achievement draft${achReview === 1 ? "" : "s"} waiting for your confirmation (not public).`, href: "/admin/career" },
    { show: interestsNoImg > 0, text: `${interestsNoImg} human-side section${interestsNoImg === 1 ? " uses" : "s use"} a placeholder illustration.`, href: "/admin/human-side" },
    { show: true, text: "Add your social profile URLs (hidden until a URL is set).", href: "/admin/social" },
  ].filter((t) => t.show);

  const cards = [
    { label: "Unread messages", value: unread, href: "/admin/messages" },
    { label: "Items needing review", value: expReview + achReview, href: "/admin/career" },
    { label: "Photos uploaded", value: media, href: "/admin/media" },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Everything on the public site is edited here. Changes go live within seconds, no redeploy needed." />
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card p-5 hover:border-accent">
            <p className="text-3xl font-semibold">{c.value}</p>
            <p className="mt-1 text-sm text-ink-soft">{c.label}</p>
          </Link>
        ))}
      </div>
      <section className="card mt-8 p-6">
        <h2 className="font-serif text-2xl">Your to-do list</h2>
        <ul className="mt-4 space-y-3">
          {todo.map((t) => (
            <li key={t.text} className="flex items-start gap-3 text-sm">
              <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
              <Link href={t.href} className="hover:text-accent">{t.text}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8 rounded-2xl border border-dashed border-line p-6 text-sm text-ink-soft">
        <p className="font-medium text-ink">Coming in the next phases</p>
        <p className="mt-2">Blog and stories with a rich text editor, photo gallery, visual crop/zoom/rotate image editor, and the anonymous “Let’s Talk” inbox with moderation.</p>
      </section>
    </>
  );
}
