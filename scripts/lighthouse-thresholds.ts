// Pure launch-gate logic for `pnpm lighthouse` (launch-qa, LQ-3). No I/O, so
// it is unit-tested; scripts/lighthouse.ts only orchestrates around it.

export const THRESHOLDS = {
  performance: 0.95,
  accessibility: 1,
  "best-practices": 1,
  seo: 1,
  lcpMs: 2500,
  cls: 0.1,
} as const;

export type LighthouseResult = {
  performance: number | null;
  accessibility: number | null;
  "best-practices": number | null;
  seo: number | null;
  lcpMs: number | null;
  cls: number | null;
};

const MUST_BE_PERFECT = ["accessibility", "best-practices", "seo"] as const;

/** Middle run when sorted by performance score (null sorts as 0). */
export function pickMedian(runs: LighthouseResult[]): LighthouseResult {
  const sorted = [...runs].sort(
    (a, b) => (a.performance ?? 0) - (b.performance ?? 0),
  );
  const middle = sorted[Math.floor(sorted.length / 2)];
  if (!middle) throw new Error("pickMedian needs at least one run");
  return middle;
}

/**
 * Returns one message per failed check; an empty list means the gate passes.
 * Performance, LCP and CLS are judged on the median run; Accessibility, Best
 * Practices and SEO must be 100 on every run. A null value always fails.
 */
export function evaluate(runs: LighthouseResult[]): string[] {
  const failures: string[] = [];
  const median = pickMedian(runs);

  if (median.performance === null || median.performance < THRESHOLDS.performance) {
    failures.push(
      `Performance (median) ${format(median.performance)} < ${THRESHOLDS.performance * 100}`,
    );
  }
  if (median.lcpMs === null || median.lcpMs > THRESHOLDS.lcpMs) {
    failures.push(`LCP (median) ${format(median.lcpMs)} ms > ${THRESHOLDS.lcpMs} ms`);
  }
  if (median.cls === null || median.cls > THRESHOLDS.cls) {
    failures.push(`CLS (median) ${format(median.cls)} > ${THRESHOLDS.cls}`);
  }
  runs.forEach((result, index) => {
    for (const key of MUST_BE_PERFECT) {
      const score = result[key];
      if (score === null || score < THRESHOLDS[key]) {
        failures.push(`run ${index + 1}: ${key} ${format(score)} < 1`);
      }
    }
  });
  return failures;
}

function format(value: number | null): string {
  return value === null ? "null" : String(value);
}
