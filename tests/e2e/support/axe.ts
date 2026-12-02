import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

// WCAG 2.2 AA plus the A levels it builds on (launch-qa, LQ-1.1).
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// A scan that checks almost nothing would pass vacuously.
const MIN_PASSES = 10;

/**
 * Runs axe on the current page and fails on ANY violation, whatever its
 * impact. The message lists "id (impact): help -> selectors".
 */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const report = results.violations
    .map(
      (v) =>
        `${v.id} (${v.impact ?? "unknown"}): ${v.help} -> ${v.nodes
          .map((n) => n.target.join(" "))
          .join(" | ")}`,
    )
    .join("\n");
  expect(results.violations, `axe violations:\n${report}`).toEqual([]);
  expect(results.passes.length, "axe passes (non-vacuous scan)").toBeGreaterThan(
    MIN_PASSES,
  );
}
