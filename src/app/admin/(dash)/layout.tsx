import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { signOut } from "../actions";
import { AdminNav } from "./admin-nav";

async function Gate({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-card p-4 md:sticky md:top-0 md:h-dvh md:border-b-0 md:border-r">
        <div className="mb-4 flex items-center justify-between md:block">
          <Link href="/admin" className="font-serif text-xl">Journal admin</Link>
          <p className="hidden truncate text-xs text-ink-soft md:mt-1 md:block">{user.email}</p>
        </div>
        <AdminNav />
        <div className="mt-4 flex gap-2 md:mt-8 md:flex-col">
          <Link href="/" target="_blank" className="btn-ghost px-3 py-1.5">View site ↗</Link>
          <form action={signOut}><button className="btn-ghost w-full px-3 py-1.5">Sign out</button></form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-4xl p-4 sm:p-8">{children}</main>
    </div>
  );
}

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-ink-soft">Loading…</div>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
