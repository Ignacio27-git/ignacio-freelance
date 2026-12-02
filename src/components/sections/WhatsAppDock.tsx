import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { DockHandoff } from "@/components/dock/DockHandoff";
import { contact } from "@/config/contact";
import { hero } from "@/content/hero";

// Without JS the island never resolves `pending`, so the dock would stay
// hidden. Unlayered CSS beats the layered Tailwind utilities, and it sets no
// `display`, so the desktop `display: none` still applies.
const NO_JS_VISIBLE =
  "[data-dock-state]{visibility:visible;opacity:1;translate:none}";

// Server-rendered card, handed to the client island that shows and hides it
// around the hero and final CTAs (D-135). Page clearance for it lives in
// globals.css (--dock-clearance).
export function WhatsAppDock() {
  return (
    <DockHandoff>
      <div
        data-surface="card"
        className="mx-auto max-w-card rounded-card bg-card p-2.5 shadow-dock"
      >
        <Button
          size="dock"
          href={contact.routes.whatsapp}
          target="_blank"
          allowReferrer
          className="w-full"
        >
          <Icon name="chat" />
          {hero.whatsappCta}
        </Button>
      </div>
      <noscript>
      <style>{NO_JS_VISIBLE}</style>
      </noscript>
    </DockHandoff>
  );
}
