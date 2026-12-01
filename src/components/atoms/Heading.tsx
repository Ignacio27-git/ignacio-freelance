import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type HeadingVariant = "display" | "headline" | "title" | "title-step";
export type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "text-display wide:text-display-wide",
  headline: "text-headline wide:text-headline-wide text-balance max-w-[20ch]",
  title: "text-title",
  "title-step": "text-title-step",
};

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Visual role. Independent from the semantic level. */
  variant: HeadingVariant;
  /** Semantic heading level. */
  as: HeadingLevel;
};

export function Heading({
  variant,
  as: Tag,
  className,
  ...rest
}: HeadingProps) {
  return <Tag className={cx(VARIANT_CLASSES[variant], className)} {...rest} />;
}
