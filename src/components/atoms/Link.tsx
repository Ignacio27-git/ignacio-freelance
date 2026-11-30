import type { AnchorHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { withSafeRel } from "@/lib/safe-rel";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

// Native anchor on purpose: contact routes are analytics redirect pages
// (D-08), so client-side navigation from next/link would add nothing.
export function Link({ className, rel, target, ...rest }: LinkProps) {
  return (
    <a
      className={cx("inline-flex min-h-11 items-center underline hover:no-underline", className)}
      rel={withSafeRel(target, rel)}
      target={target}
      {...rest}
    />
  );
}
