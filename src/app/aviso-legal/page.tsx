import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalRoutes } from "@/config/legal";
import { notice } from "@/content/legal/notice";
import { pageOpenGraph } from "@/lib/open-graph";

// The folder name equals `legalRoutes.notice` (LP-1.b; a test enforces it).
export const metadata: Metadata = {
  title: notice.metaTitle,
  description: notice.description,
  alternates: { canonical: legalRoutes.notice },
  openGraph: pageOpenGraph(legalRoutes.notice),
  robots: { index: false, follow: true },
};

export default function NoticePage() {
  return <LegalPage doc={notice} />;
}
