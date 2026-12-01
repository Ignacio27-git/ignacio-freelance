import type { ReactNode, SVGProps } from "react";

export type IconName = "chat" | "phone" | "globe" | "browser" | "loop";

// Stroke paths in a 24x24 box. chat, phone and globe come from
// docs/design/reference.html; browser and loop are drawn for this project.
const SHAPES: Record<IconName, ReactNode> = {
  chat: (
    <>
      <path d="M4 18.5V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H8.5L4 20.5z" />
      <path d="M8.5 9.5h7M8.5 12.5h4.5" />
    </>
  ),
  phone: (
    <path d="M6.6 3.5h2.6l1.6 4.2-2 1.4a11 11 0 0 0 6.1 6.1l1.4-2 4.2 1.6v2.6a2.1 2.1 0 0 1-2.2 2.1A16.3 16.3 0 0 1 4.5 5.7a2.1 2.1 0 0 1 2.1-2.2z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z" />
    </>
  ),
  // Window frame, title bar and two dots.
  browser: (
    <>
      <path d="M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5z" />
      <path d="M3.5 9h17M6.5 6.75h.01M9 6.75h.01" />
    </>
  ),
  // Two clockwise arcs with chevron heads, point-symmetric.
  loop: (
    <>
      <path d="M4.6 10.7A7.5 7.5 0 0 1 18.5 8.25M19.3 5.35l-.8 2.9-2.9-.8" />
      <path d="M19.4 13.3A7.5 7.5 0 0 1 5.5 15.75M4.7 18.65l.8-2.9 2.9.8" />
    </>
  ),
};

export type IconProps = Omit<SVGProps<SVGSVGElement>, "name" | "title"> & {
  name: IconName;
  /** Accessible name. Without `aria-label` or `title` the icon is decorative. */
  title?: string;
};

export function Icon({
  name,
  title,
  "aria-label": ariaLabel,
  ...rest
}: IconProps) {
  const labelled = Boolean(ariaLabel ?? title);
  return (
    <svg
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(labelled
        ? { role: "img", "aria-label": ariaLabel }
        : { "aria-hidden": true, focusable: false })}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {SHAPES[name]}
    </svg>
  );
}
