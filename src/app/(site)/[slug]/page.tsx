import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPageSlugs } from "@/lib/content";
import { PageView, pageMetadata } from "@/lib/page-view";

const RESERVED = new Set(["home", "human-side"]);
const DEFAULT_SLUGS = ["about", "career", "skills", "contact"];

export async function generateStaticParams() {
  const slugs = (await getPageSlugs()).filter((s) => !RESERVED.has(s));
  return (slugs.length ? slugs : DEFAULT_SLUGS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  return pageMetadata(slug);
}

async function Content({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  if (RESERVED.has(slug)) notFound();
  return <PageView slug={slug} />;
}

export default function GenericPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-24 text-ink-soft">…</div>}>
      <Content params={params} />
    </Suspense>
  );
}
