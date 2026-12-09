import type { MetadataRoute } from "next";
import { getInterests, getPageSlugs } from "@/lib/content";
import { SITE_URL } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, interests] = await Promise.all([getPageSlugs(), getInterests()]);
  const pages = slugs.filter((s) => !s.startsWith("home-")).map((s) => ({ url: s === "home" ? SITE_URL : `${SITE_URL}/${s}` }));
  const extra = interests.map((i) => ({ url: `${SITE_URL}/human-side/${i.slug}` }));
  return [...pages, ...extra];
}
