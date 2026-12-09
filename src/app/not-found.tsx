import Link from "next/link";
import { t } from "@/components/site/text";
import { getSiteData } from "@/lib/content";

export default async function NotFound() {
  const { settings } = await getSiteData();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-4">{t(settings, "notfound.heading", "Page not found")}</h1>
      <p className="prose-body mt-4 max-w-md">{t(settings, "notfound.body")}</p>
      <Link href="/" className="btn-primary mt-8">{t(settings, "notfound.link_label", "Home")}</Link>
    </main>
  );
}
