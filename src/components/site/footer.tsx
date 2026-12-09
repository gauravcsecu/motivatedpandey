import Link from "next/link";
import type { NavItem, Settings, SocialLink } from "@/lib/types";
import { SocialIcon } from "./social-icon";
import { t } from "./text";

export function Footer({ settings, nav, social, year }: { settings: Settings; nav: NavItem[]; social: SocialLink[]; year: number }) {
  return (
    <footer className="mt-24 border-t border-line bg-muted">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl">{t(settings, "header.brand_label", "Gaurav Pandey")}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{t(settings, "footer.tagline")}</p>
        </div>
        {nav.length > 0 && (
          <div>
            <p className="eyebrow">{t(settings, "footer.nav_heading", "Explore")}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {nav.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} className="text-ink-soft hover:text-accent">{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {social.length > 0 && (
          <div>
            <p className="eyebrow">{t(settings, "footer.social_heading", "Elsewhere")}</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {social.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={s.label}
                     className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink-soft transition-colors hover:border-accent hover:text-accent">
                    <SocialIcon platform={s.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="border-t border-line">
        <p className="container-page py-6 text-xs text-ink-soft">
          {t(settings, "footer.copyright", "© {year}").replace("{year}", String(year))}
        </p>
      </div>
    </footer>
  );
}
