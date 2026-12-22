"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  HANDOFF_SELECTOR,
  observeDockHandoff,
} from "@/components/dock/observe-handoff";

type DockState = "pending" | "hidden" | "visible";

// Wrapper for the two floating contact buttons: content-sized (56px wide) and
// tap-through (`pointer-events-none`), so the 12px gap and the 16px padding
// never swallow taps; the links turn pointer events back on.
// The static HTML ships `pending`, styled as hidden. JS resolves it to
// `hidden` (any part of a card is in the viewport) or `visible`. `inert` is added only in
// `hidden`: it cannot be undone from CSS, so the `<noscript>` fallback could
// not reveal a dock that shipped inert. Visibility, opacity and translate are
// the only animated properties (no transition-delay needed: `visibility`
// stays visible for the whole fade-out).
const WRAPPER_CLASSES = [
  "pointer-events-none fixed right-4 bottom-0 z-10 flex flex-col gap-3 pb-4 supports-[padding:env(safe-area-inset-bottom)]:right-[calc(16px+env(safe-area-inset-right,0px))] supports-[padding:env(safe-area-inset-bottom)]:pb-[calc(16px+env(safe-area-inset-bottom,0px))] desktop:hidden",
  "invisible translate-y-3 opacity-0",
  // Plain ease-out over 350ms (D-150): the expo curve finished the change in
  // ~50ms and read as a pop on a real iPhone.
  "transition-[opacity,translate,visibility] duration-350 ease-[ease-out]",
  "data-[dock-state=visible]:visible data-[dock-state=visible]:translate-y-0 data-[dock-state=visible]:opacity-100",
].join(" ");

export function DockHandoff({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DockState>("pending");

  useEffect(() => {
    return observeDockHandoff({
      targets: [...document.querySelectorAll(HANDOFF_SELECTOR)],
      onChange: (anyOnScreen) => setState(anyOnScreen ? "hidden" : "visible"),
    });
  }, []);

  return (
    <div
      data-testid="whatsapp-dock"
      data-dock-state={state}
      inert={state === "hidden"}
      className={WRAPPER_CLASSES}
    >
      {children}
    </div>
  );
}
