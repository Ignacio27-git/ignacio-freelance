import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { contact } from "@/config/contact";
import { hero } from "@/content/hero";

// Always visible below the desktop breakpoint: no scroll or reveal logic.
// Page clearance for it lives in globals.css (--dock-clearance).
export function WhatsAppDock() {
  return (
    <div
      data-testid="whatsapp-dock"
      className="fixed inset-x-0 bottom-0 z-10 px-3 pb-3 supports-[padding:env(safe-area-inset-bottom)]:pb-[calc(12px+env(safe-area-inset-bottom,0px))] desktop:hidden"
    >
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
    </div>
  );
}
