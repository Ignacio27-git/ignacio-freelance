import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type TextVariant = "lead" | "body" | "label";
export type TextElement = "p" | "span" | "div" | "label";

const VARIANT_CLASSES: Record<TextVariant, string> = {
  lead: "text-lead wide:text-lead-wide",
  body: "text-body",
  label: "text-label uppercase",
};

export type TextProps = HTMLAttributes<HTMLElement> & {
  variant?: TextVariant;
  /** Defaults to `p`, or `span` for the label variant. */
  as?: TextElement;
};

export function Text({
  variant = "body",
  as,
  className,
  ...rest
}: TextProps) {
  const Tag = as ?? (variant === "label" ? "span" : "p");
  return <Tag className={cx(VARIANT_CLASSES[variant], className)} {...rest} />;
}
