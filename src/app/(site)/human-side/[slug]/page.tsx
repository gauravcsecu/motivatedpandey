import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MediaImage } from "@/components/site/media-image";
import { Paragraphs, t } from "@/components/site/text";
import { getInterest, getInterests, getSiteData } from "@/lib/content";

export async function generateStaticParams() {
  const items = await getInterests();
  return (items.length ? items.map((i) => i.slug) : ["cooking"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/human-side/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = await getInterest(slug);
  if (!item) return {};
  return { title: `${item.title} — Gaurav Pandey`, description: item.summary ?? undefined, alternates: { canonical: `/human-side/${slug}` } };
}

async function Content({ params }: { params: PageProps<"/human-side/[slug]">["params"] }) {
  const { slug } = await params;
  const [item, site] = await Promise.all([getInterest(slug), getSiteData()]);
  if (!item) notFound();
  const s = site.settings;
  return (
    <article className="container-page max-w-4xl py-16 sm:py-24">
      <Link href="/human-side" className="text-sm text-ink-soft hover:text-accent">← {t(s, "common.back_label", "Back")}</Link>
      <h1 className="h-display mt-6">{item.title}</h1>
      {item.summary && <p className="mt-5 font-serif text-xl italic text-ink-soft">{item.summary}</p>}
      <MediaImage media={item.image} fallbackKind={item.slug} fallbackLabel={`${item.title} illustration`}
        className="mt-10 aspect-[16/9] w-full rounded-2xl border border-line" sizes="(min-width: 1024px) 896px, 100vw" priority />
      {item.body ? (
        <Paragraphs text={item.body} className="prose-body mt-10" />
      ) : (
        <p className="mt-10 rounded-xl border border-dashed border-line p-6 text-center text-ink-soft">{t(s, "common.coming_soon")}</p>
      )}
    </article>
  );
}

export default function InterestPage({ params }: PageProps<"/human-side/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-24 text-ink-soft">…</div>}>
      <Content params={params} />
    </Suspense>
  );
}
