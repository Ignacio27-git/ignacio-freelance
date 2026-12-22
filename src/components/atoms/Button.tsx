import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { newTabHint } from "@/content/a11y";
import { cx } from "@/lib/cx";
import { withSafeRel } from "@/lib/safe-rel";

export type ButtonVariant = "primary" | "secondary";

type Shared = {
  variant?: ButtonVariant;
  className?: string;
};

type AsLink = Shared & {
  href: string;
  /** Keeps the referrer on `target="_blank"` links (rel `noopener` only). */
  allowReferrer?: boolean;
} & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "className"
  >;

type AsButton = Shared & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className"
  >;

export type ButtonProps = AsLink | AsButton;

const BASE =
  "inline-flex items-center justify-center font-bold transition-[background-color,scale] duration-[200ms,160ms] ease-out-expo motion-safe:active:scale-[0.985]";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "gap-2.5 rounded-button bg-accent px-5 text-on-accent hover:bg-accent-deep active:bg-accent-deep",
  // Text action: never a second filled button (DESIGN.md, acción secundaria).
  secondary: "gap-2 text-current hover:underline active:underline",
};

// Hit areas: the filled button is 60px; the text action keeps the 44px minimum.
const SIZE_CLASSES: Record<ButtonVariant, string> = {
  primary: "min-h-15 text-action",
  secondary: "min-h-11 text-action",
};

export function Button({
  variant = "primary",
  className,
  ...rest
}: ButtonProps) {
  const classes = cx(
    BASE,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[variant],
    className,
  );

  if (rest.href !== undefined) {
    const { rel, target, allowReferrer, children, ...anchor } = rest;
    return (
      <a
        className={classes}
        rel={withSafeRel(target, rel, { allowReferrer })}
        target={target}
        {...anchor}
      >
        {children}
        {target === "_blank" && <span className="sr-only">{newTabHint}</span>}
      </a>
    );
  }

  const { type = "button", ...button } = rest;
  return <button type={type} className={classes} {...button} />;
}
