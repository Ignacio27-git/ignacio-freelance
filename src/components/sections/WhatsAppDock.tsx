import { FloatingLink } from "@/components/atoms/FloatingLink";
import { Icon } from "@/components/atoms/Icon";
import { WhatsAppGlyph } from "@/components/atoms/WhatsAppGlyph";
import { DockHandoff } from "@/components/dock/DockHandoff";
import { contact } from "@/config/contact";
import { hero } from "@/content/hero";

// Without JS the island never resolves `pending`, so the dock would stay
// hidden. Unlayered CSS beats the layered Tailwind utilities, and it sets no
// `display`, so the desktop `display: none` still applies.
const NO_JS_VISIBLE =
  "[data-dock-state]{visibility:visible;opacity:1;translate:none}";

// Two round contact buttons (call above, WhatsApp below, DOM order = visual
// order), handed to the client island that shows and hides them together
// around the hero and final CTAs (D-135). Page clearance for them lives in
// globals.css (--dock-clearance).
export function WhatsAppDock() {
  return (
    <DockHandoff>
      <FloatingLink href={contact.routes.call} label={hero.callLink} tone="card">
        <Icon name="phone" width={24} height={24} />
      </FloatingLink>
      <FloatingLink
        href={contact.routes.whatsapp}
        label={hero.whatsappCta}
        tone="whatsapp"
        target="_blank"
        allowReferrer
      >
        <WhatsAppGlyph />
      </FloatingLink>
      <noscript>
        <style>{NO_JS_VISIBLE}</style>
      </noscript>
    </DockHandoff>
  );
}
