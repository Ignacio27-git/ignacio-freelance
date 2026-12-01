/** Adds `noopener noreferrer` to `rel` whenever the link opens a new tab. */
export function withSafeRel(
  target: string | undefined,
  rel: string | undefined,
): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return [...tokens].join(" ");
}
