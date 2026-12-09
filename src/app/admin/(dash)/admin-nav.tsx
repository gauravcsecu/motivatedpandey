"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/settings", label: "Site text & theme" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/pages", label: "Pages & sections" },
  { href: "/admin/navigation", label: "Navigation" },
  { href: "/admin/career", label: "Career & achievements" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/human-side", label: "Human side" },
  { href: "/admin/social", label: "Social links" },
  { href: "/admin/media", label: "Media library" },
  { href: "/admin/messages", label: "Contact messages" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {LINKS.map((l) => {
          const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-lg px-3 py-2 text-sm ${active ? "bg-ink text-bg" : "text-ink-soft hover:bg-muted hover:text-ink"}`}>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
