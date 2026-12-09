import { PageView, pageMetadata } from "@/lib/page-view";

export function generateMetadata() {
  return pageMetadata("human-side");
}

export default function HumanSidePage() {
  return <PageView slug="human-side" />;
}
