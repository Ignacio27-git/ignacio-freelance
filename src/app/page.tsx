import { About } from "@/components/sections/About";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { Process } from "@/components/sections/Process";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { WhatsAppDock } from "@/components/sections/WhatsAppDock";

export default function Home() {
  return (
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
  );
}
