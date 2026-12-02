"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  HANDOFF_SELECTOR,
  observeDockHandoff,
} from "@/components/dock/observe-handoff";

type DockState = "pending" | "hidden" | "visible";

// The static HTML ships `pending`, styled as hidden. JS resolves it to
// `hidden` (a card CTA is on screen) or `visible`. `inert` is added only in
// `hidden`: it cannot be undone from CSS, so the `<noscript>` fallback could
// not reveal a dock that shipped inert. Visibility, opacity and translate are
// the only animated properties (no transition-delay needed: `visibility`
// stays visible for the whole fade-out).
const WRAPPER_CLASSES = [
  "fixed inset-x-0 bottom-0 z-10 px-3 pb-3 supports-[padding:env(safe-area-inset-bottom)]:pb-[calc(12px+env(safe-area-inset-bottom,0px))] desktop:hidden",
  "invisible translate-y-3 opacity-0",
  "transition-[opacity,translate,visibility] duration-200 ease-out-expo",
  "data-[dock-state=visible]:visible data-[dock-state=visible]:translate-y-0 data-[dock-state=visible]:opacity-100",
].join(" ");

export function DockHandoff({ children }: { children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<DockState>("pending");

  useEffect(() => {
    const dock = wrapper.current;
    if (!dock) return;
    return observeDockHandoff({
      targets: [...document.querySelectorAll(HANDOFF_SELECTOR)],
      dock,
      onChange: (anyOnScreen) => setState(anyOnScreen ? "hidden" : "visible"),
    });
  }, []);

  return (
    <div
      ref={wrapper}
      data-testid="whatsapp-dock"
      data-dock-state={state}
      inert={state === "hidden"}
      className={WRAPPER_CLASSES}
    >
      {children}
    </div>
  );
}
