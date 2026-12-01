import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { Services } from "@/components/sections/Services";
import { WhatsAppDock } from "@/components/sections/WhatsAppDock";

export default function Home() {
  return (
    <main>
      <Hero />
      <Problem />
      <Services />
      <WhatsAppDock />
    </main>
  );
}
