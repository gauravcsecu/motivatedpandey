import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/site/sections";
import { getPage, getSiteData } from "@/lib/content";

export async function pageMetadata(slug: string): Promise<Metadata> {
  const [data, site] = await Promise.all([getPage(slug), getSiteData()]);
  const s = site.settings;
  const title = data?.page.seo_title || (slug === "home" ? s["seo.default_title"] : data?.page.title) || s["site.name"] || "Gaurav Pandey";
  const description = data?.page.seo_description || s["seo.default_description"] || undefined;
  const url = slug === "home" ? "/" : `/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: s["site.name"], type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function PageView({ slug }: { slug: string }) {
  const [data, site] = await Promise.all([getPage(slug), getSiteData()]);
  if (!data) notFound();
  return (
    <SectionRenderer
      sections={data.sections}
      ctx={{ settings: site.settings, profile: site.profile, social: site.social }}
    />
  );
}
