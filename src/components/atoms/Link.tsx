import type { AnchorHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { withSafeRel } from "@/lib/safe-rel";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  /** Keeps the referrer on `target="_blank"` links (rel `noopener` only). */
  allowReferrer?: boolean;
};

// Native anchor on purpose: contact routes are analytics redirect pages
// (D-08), so client-side navigation from next/link would add nothing.
export function Link({
  className,
  rel,
  target,
  allowReferrer,
  ...rest
}: LinkProps) {
  return (
    <a
      className={cx("inline-flex min-h-11 items-center underline hover:no-underline", className)}
      rel={withSafeRel(target, rel, { allowReferrer })}
      target={target}
      {...rest}
    />
  );
}
