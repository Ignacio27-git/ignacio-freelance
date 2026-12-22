import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { newTabHint } from "@/content/a11y";
import { cx } from "@/lib/cx";
import { withSafeRel } from "@/lib/safe-rel";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "default" | "dock";

type Shared = {
  variant?: ButtonVariant;
  size?: ButtonSize;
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

// Hit areas: the filled button is 60px (52px in the dock); the text action
// keeps the 44px minimum and only changes its text size.
const SIZE_CLASSES: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    default: "min-h-15 text-action",
    dock: "min-h-13 px-4.5 text-action-dock",
  },
  secondary: {
    default: "min-h-11 text-action",
    dock: "min-h-11 text-action-dock",
  },
};

export function Button({
  variant = "primary",
  size = "default",
  className,
  ...rest
}: ButtonProps) {
  const classes = cx(
    BASE,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[variant][size],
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
