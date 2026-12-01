export type SafeRelOptions = {
  /** Keeps the referrer (drops `noreferrer`); `noopener` is still added. */
  allowReferrer?: boolean;
};

/**
 * Adds `noopener noreferrer` to `rel` whenever the link opens a new tab.
 * With `allowReferrer` only `noopener` is added, so analytics can still read
 * the referrer on the destination page.
 */
export function withSafeRel(
  target: string | undefined,
  rel: string | undefined,
  { allowReferrer = false }: SafeRelOptions = {},
): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  if (!allowReferrer) tokens.add("noreferrer");
  return [...tokens].join(" ");
}
