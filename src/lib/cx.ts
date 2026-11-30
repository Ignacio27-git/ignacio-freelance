export type ClassValue = string | false | null | undefined;

/** Joins truthy class names; falsy values are dropped. */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
