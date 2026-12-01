import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalRoutes } from "@/config/legal";
import { privacy } from "@/content/legal/privacy";
import { pageOpenGraph } from "@/lib/open-graph";

// The folder name equals `legalRoutes.privacy` (LP-1.b; a test enforces it).
export const metadata: Metadata = {
  title: privacy.metaTitle,
  description: privacy.description,
  alternates: { canonical: legalRoutes.privacy },
  openGraph: pageOpenGraph(legalRoutes.privacy),
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />;
}
