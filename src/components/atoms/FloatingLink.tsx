import type { ReactNode } from "react";
import { newTabHint } from "@/content/a11y";
import { cx } from "@/lib/cx";
import { withSafeRel } from "@/lib/safe-rel";

export type FloatingLinkTone = "whatsapp" | "card";

export type FloatingLinkProps = {
  href: string;
  /** Visually hidden accessible name. */
  label: string;
  tone: FloatingLinkTone;
  /** Decorative icon (the label already names the link). */
  children: ReactNode;
  target?: "_blank";
  /** Keeps the referrer on `target="_blank"` links (rel `noopener` only). */
  allowReferrer?: boolean;
};

// Two-tone focus ring: the base outline (focus-on-desk, 3px, offset 3px) plus an
// ink ring that fills the offset gap, so it reads over desk and card sections.
// `rounded-circle` lives in utilities and beats the base focus border-radius.
const BASE =
  "pointer-events-auto inline-flex size-14 items-center justify-center rounded-circle shadow-desk transition-[scale] duration-[160ms] ease-out-expo motion-safe:active:scale-[0.94] focus-visible:outline-focus-on-desk focus-visible:ring-3 focus-visible:ring-ink";

const TONE_CLASSES: Record<FloatingLinkTone, string> = {
  whatsapp: "bg-whatsapp text-on-accent",
  card: "bg-card text-ink",
};

export function FloatingLink({
  href,
  label,
  tone,
  children,
  target,
  allowReferrer,
}: FloatingLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={withSafeRel(target, undefined, { allowReferrer })}
      className={cx(BASE, TONE_CLASSES[tone])}
    >
      {children}
      <span className="sr-only">{label}</span>
      {target === "_blank" && <span className="sr-only">{newTabHint}</span>}
    </a>
  );
}
