// Local launch gate (launch-qa, LQ-3): serves out/ on 4173, drives Playwright's
// Chromium through the Lighthouse Node API (mobile, simulated 4G, 3 runs) and
// judges the result with lighthouse-thresholds.ts. Run it with
// `pnpm lighthouse`. Never runs in CI. Spawns only node and Chromium with fixed
// argv (shell: false). Keep this file free of TypeScript-only runtime syntax.
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import {
  THRESHOLDS,
  evaluate,
  pickMedian,
  type LighthouseResult,
} from "./lighthouse-thresholds.ts";

const SERVER_PORT = 4173;
const DEBUG_PORT = 9223;
const RUNS = 3;
const URL_UNDER_TEST = `http://localhost:${SERVER_PORT}/`;
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];

async function waitForServer(): Promise<void> {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(URL_UNDER_TEST)).status === 200) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Server did not answer 200 on ${URL_UNDER_TEST} in 15s`);
}

async function portIsBusy(): Promise<boolean> {
  try {
    await fetch(URL_UNDER_TEST);
    return true;
  } catch {
    return false;
  }
}

function startServer(): ChildProcess {
  const require = createRequire(import.meta.url);
  const pkgPath = require.resolve("serve/package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const bin = join(dirname(pkgPath), pkg.bin.serve ?? pkg.bin);
  return spawn(
    process.execPath,
    [bin, "out", "-l", String(SERVER_PORT), "--no-port-switching", "--no-clipboard"],
    { stdio: "ignore", shell: false },
  );
}

function score(category: { score: number | null } | undefined): number | null {
  return category?.score ?? null;
}

async function main(): Promise<number> {
  if (!existsSync("out/index.html")) {
    console.error("out/ is missing: run `pnpm build` first.");
    return 1;
  }
  if (await portIsBusy()) {
    console.error(`Port ${SERVER_PORT} is busy: stop the other server first.`);
    return 1;
  }
  mkdirSync("lighthouse-reports", { recursive: true });

  const server = startServer();
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  try {
    await waitForServer();
    browser = await chromium.launch({
      args: [`--remote-debugging-port=${DEBUG_PORT}`],
    });
    const results: LighthouseResult[] = [];
    for (let index = 1; index <= RUNS; index++) {
      const run = await lighthouse(URL_UNDER_TEST, {
        port: DEBUG_PORT,
        output: "json",
        logLevel: "error",
      }, {
        extends: "lighthouse:default",
        settings: {
          formFactor: "mobile",
          throttlingMethod: "simulate",
          onlyCategories: CATEGORIES,
        },
      });
      if (!run) throw new Error(`Lighthouse returned no result on run ${index}`);
      const { lhr } = run;
      writeFileSync(`lighthouse-reports/run-${index}.json`, JSON.stringify(lhr, null, 2));
      results.push({
        performance: score(lhr.categories.performance),
        accessibility: score(lhr.categories.accessibility),
        "best-practices": score(lhr.categories["best-practices"]),
        seo: score(lhr.categories.seo),
        lcpMs: lhr.audits["largest-contentful-paint"]?.numericValue ?? null,
        cls: lhr.audits["cumulative-layout-shift"]?.numericValue ?? null,
      });
    }

    results.forEach((r, i) => console.log(`run ${i + 1}:`, JSON.stringify(r)));
    const median = pickMedian(results);
    console.table([
      { metric: "Performance (median)", value: median.performance, threshold: `>= ${THRESHOLDS.performance}` },
      { metric: "LCP ms (median)", value: median.lcpMs, threshold: `<= ${THRESHOLDS.lcpMs}` },
      { metric: "CLS (median)", value: median.cls, threshold: `<= ${THRESHOLDS.cls}` },
      { metric: "A11y/BP/SEO (every run)", value: "see runs", threshold: "= 1" },
    ]);
    const failures = evaluate(results);
    if (failures.length > 0) {
      console.error(`FAIL\n- ${failures.join("\n- ")}`);
      return 1;
    }
    console.log("PASS: all thresholds met.");
    return 0;
  } finally {
    await browser?.close();
    server.kill();
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
