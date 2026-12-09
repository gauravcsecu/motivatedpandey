import { MessageActions } from "./message-actions";
import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/lib/admin-data";

export default async function MessagesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("contact_messages").select("id,name,email,subject,body,is_read,created_at").order("created_at", { ascending: false }).limit(200);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Contact messages" description="Private. Only you can read these." />
      {rows.length === 0 && <p className="text-sm text-ink-soft">No messages yet.</p>}
      <ul className="space-y-3">
        {rows.map((m) => (
          <li key={m.id} className={`card p-5 ${m.is_read ? "opacity-75" : ""}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{m.name || "Anonymous"} {!m.is_read && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[11px] text-white">New</span>}</p>
              <time className="text-xs text-ink-soft" dateTime={m.created_at}>{new Date(m.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</time>
            </div>
            {(m.email || m.subject) && <p className="mt-1 text-sm text-ink-soft">{[m.email, m.subject].filter(Boolean).join(" · ")}</p>}
            <p className="mt-3 whitespace-pre-line text-sm">{m.body}</p>
            <MessageActions id={m.id} isRead={m.is_read} />
          </li>
        ))}
      </ul>
    </>
  );
}
