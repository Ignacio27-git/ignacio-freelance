import type { Metadata } from "next";
import { JsonLd } from "@/components/atoms/JsonLd";
import { About } from "@/components/sections/About";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { Process } from "@/components/sections/Process";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { WhatsAppDock } from "@/components/sections/WhatsAppDock";
import { buildPersonJsonLd } from "@/lib/json-ld";

// Title, description and share tags come from the root layout; the page only
// adds its canonical, resolved against metadataBase to the bare origin (D-40).
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={buildPersonJsonLd()} />
      <main>
        <Hero />
        <Problem />
        <Services />
        <Process />
        <Projects />
        <About />
        <FinalCta />
        <WhatsAppDock />
      </main>
    </>
  );
}
