import { cx } from "@/lib/cx";

export type MonogramProps = {
  /** Accessible name. Without it the monogram is decorative. */
  label?: string;
  className?: string;
};

export function Monogram({ label, className }: MonogramProps) {
  return (
    <span
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={cx(
        "grid size-11.5 shrink-0 place-items-center rounded-circle border-2 border-accent bg-card text-base font-extrabold tracking-[0.02em] text-accent",
        className,
      )}
    >
      IJ
    </span>
  );
}
