// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  THRESHOLDS,
  evaluate,
  pickMedian,
  type LighthouseResult,
} from "./lighthouse-thresholds";

function run(overrides: Partial<LighthouseResult> = {}): LighthouseResult {
  return {
    performance: 0.98,
    accessibility: 1,
    "best-practices": 1,
    seo: 1,
    lcpMs: 1800,
    cls: 0,
    ...overrides,
  };
}

describe("THRESHOLDS", () => {
  it("fixes the confirmed launch gate values", () => {
    expect(THRESHOLDS).toEqual({
      performance: 0.95,
      accessibility: 1,
      "best-practices": 1,
      seo: 1,
      lcpMs: 2500,
      cls: 0.1,
    });
  });
});

describe("pickMedian", () => {
  it("returns the middle run when sorted by performance", () => {
    const runs = [
      run({ performance: 0.99 }),
      run({ performance: 0.9 }),
      run({ performance: 0.96 }),
    ];
    expect(pickMedian(runs).performance).toBe(0.96);
  });

  it("does not mutate the input order", () => {
    const runs = [run({ performance: 0.99 }), run({ performance: 0.9 })];
    pickMedian(runs);
    expect(runs[0]?.performance).toBe(0.99);
  });
});

describe("evaluate", () => {
  it("passes three clean runs", () => {
    expect(evaluate([run(), run(), run()])).toEqual([]);
  });

  it("names Performance when the median is below 95", () => {
    const failures = evaluate([
      run({ performance: 0.93 }),
      run({ performance: 0.93 }),
      run({ performance: 0.99 }),
    ]);
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatch(/Performance/);
  });

  it("tolerates one slow outlier when the median passes", () => {
    expect(
      evaluate([run({ performance: 0.8, lcpMs: 4000 }), run(), run()]),
    ).toEqual([]);
  });

  it("flags LCP and CLS on the median", () => {
    const failures = evaluate([
      run({ lcpMs: 2600, cls: 0.2 }),
      run({ lcpMs: 2600, cls: 0.2 }),
      run(),
    ]);
    expect(failures.join("\n")).toMatch(/LCP/);
    expect(failures.join("\n")).toMatch(/CLS/);
  });

  it.each(["accessibility", "best-practices", "seo"] as const)(
    "requires %s = 100 on every run, not only the median",
    (key) => {
      const failures = evaluate([run({ [key]: 0.97 }), run(), run()]);
      expect(failures).toHaveLength(1);
      expect(failures[0]).toMatch(/run 1/);
    },
  );

  it("treats a null score as a failure", () => {
    const failures = evaluate([run({ seo: null }), run(), run()]);
    expect(failures.join("\n")).toMatch(/seo/i);
  });

  it("treats a null LCP as a failure", () => {
    expect(evaluate([run({ lcpMs: null }), run({ lcpMs: null }), run()])).not.toEqual([]);
  });
});
