import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { t } from "@/components/site/text";
import { getSiteData } from "@/lib/content";

const HEX = /^#[0-9a-fA-F]{6}$/;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, headerNav, footerNav, social, year } = await getSiteData();
  const accent = settings["theme.accent_color"];
  return (
    <div style={HEX.test(accent ?? "") ? ({ "--accent": accent } as React.CSSProperties) : undefined} className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">
        {t(settings, "common.skip_link", "Skip to content")}
      </a>
      <Header brand={t(settings, "header.brand_label", "Gaurav Pandey")} items={headerNav} menuLabel={t(settings, "header.menu_label", "Menu")} />
      <main id="main" className="flex-1">{children}</main>
      <Footer settings={settings} nav={footerNav} social={social} year={year} />
    </div>
  );
}
