import { PageView, pageMetadata } from "@/lib/page-view";

export function generateMetadata() {
  return pageMetadata("home");
}

export default function HomePage() {
  return <PageView slug="home" />;
}
