// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..", "..");
const WORKFLOW_PATH = ".github/workflows/ci.yml";

function readText(relativePath: string): string {
  const absolute = resolve(ROOT, relativePath);
  if (!existsSync(absolute)) return "";
  return readFileSync(absolute, "utf8").replace(/\r\n/g, "\n");
}

const yaml = readText(WORKFLOW_PATH);

function jobBlock(source: string, name: string): string {
  const lines = source.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`  ${name}:`));
  if (start === -1) return "";
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (/^ {0,2}\S/.test(line) && !line.startsWith("   ")) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n");
}

function assertOrder(block: string, tokens: Array<string | RegExp>): void {
  let previous = -1;
  for (const token of tokens) {
    const index =
      typeof token === "string" ? block.indexOf(token) : block.search(token);
    expect(index, `missing token: ${String(token)}`).toBeGreaterThan(-1);
    expect(index, `token out of order: ${String(token)}`).toBeGreaterThan(
      previous,
    );
    previous = index;
  }
}

const setupOrder = [
  "pnpm/action-setup@",
  "actions/setup-node@",
  "pnpm install --frozen-lockfile",
];

describe(`CI workflow contract (${WORKFLOW_PATH})`, () => {
  it("exists", () => {
    expect(yaml, `${WORKFLOW_PATH} is missing or empty`).not.toBe("");
  });

  describe("REQ-CI-01 triggers", () => {
    it("runs on pull_request and push to main and on workflow_dispatch", () => {
      expect(yaml, WORKFLOW_PATH).toMatch(
        /^\s+pull_request:\n\s+branches:\s*(\[\s*main\s*\]|\n\s+- main)/m,
      );
      expect(yaml, WORKFLOW_PATH).toMatch(
        /^\s+push:\n\s+branches:\s*(\[\s*main\s*\]|\n\s+- main)/m,
      );
      expect(yaml, WORKFLOW_PATH).toMatch(/^\s+workflow_dispatch:/m);
    });

    it("never uses pull_request_target", () => {
      expect(yaml, WORKFLOW_PATH).not.toBe("");
      expect(yaml).not.toContain("pull_request_target");
    });
  });

  describe("REQ-CI-07 hardening", () => {
    it("declares read-only contents permissions", () => {
      expect(yaml, WORKFLOW_PATH).toMatch(
        /^permissions:\n\s+contents:\s*read\s*$/m,
      );
    });

    it("cancels superseded runs", () => {
      expect(yaml, WORKFLOW_PATH).toMatch(/^concurrency:/m);
      expect(yaml).toMatch(/cancel-in-progress:\s*true/);
    });

    it("sets timeout-minutes on every job", () => {
      for (const job of ["checks", "e2e"]) {
        expect(jobBlock(yaml, job), `job ${job}`).toMatch(
          /timeout-minutes:\s*\d+/,
        );
      }
    });

    it("pins every action by major tag", () => {
      const uses = [...yaml.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map(
        (m) => m[1],
      );
      expect(uses.length, WORKFLOW_PATH).toBeGreaterThan(0);
      for (const ref of uses) {
        expect(ref, `unpinned action ${ref}`).toMatch(/@v\d+$/);
      }
    });
  });

  describe("REQ-CI-08 no deploy, no secrets", () => {
    it("references no secrets and no deploy step", () => {
      expect(yaml, WORKFLOW_PATH).not.toBe("");
      expect(yaml).not.toContain("secrets.");
      expect(yaml).not.toMatch(/wrangler|pages deploy/i);
    });
  });

  describe("REQ-CI-06 toolchain from repository files", () => {
    it("has no version literals and reads .nvmrc", () => {
      expect(yaml, WORKFLOW_PATH).not.toBe("");
      expect(yaml).not.toMatch(/^\s+version:/m);
      expect(yaml).not.toMatch(/\bnode-version:/);
      expect(yaml).toMatch(/node-version-file:\s*\.nvmrc/);
      expect(yaml).toMatch(/cache:\s*pnpm/);
    });

    it("sources are consistent", () => {
      const pkg = JSON.parse(readText("package.json")) as {
        packageManager: string;
      };
      expect(pkg.packageManager).toMatch(/^pnpm@11\./);
      expect(readText(".nvmrc").trim()).toBe("22");
    });

    it("installs after toolchain setup in both jobs", () => {
      for (const job of ["checks", "e2e"]) {
        assertOrder(jobBlock(yaml, job), setupOrder);
      }
    });
  });

  describe("REQ-CI-02 checks job", () => {
    it("runs lint, typecheck, test, build in order and not e2e", () => {
      const block = jobBlock(yaml, "checks");
      expect(block, "job checks").not.toBe("");
      assertOrder(block, [
        "pnpm lint",
        "pnpm typecheck",
        /run:\s*pnpm test$/m,
        "pnpm build",
      ]);
      expect(block).not.toContain("test:e2e");
    });
  });

  describe("REQ-CI-03/04/05 e2e job", () => {
    const block = jobBlock(yaml, "e2e");

    it("is independent of checks", () => {
      expect(block, "job e2e").not.toBe("");
      expect(block).not.toMatch(/^\s+needs:/m);
    });

    it("caches Playwright browsers keyed on the lockfile", () => {
      expect(block, "job e2e").toMatch(/ms-playwright/);
      expect(block).toContain("hashFiles('pnpm-lock.yaml')");
    });

    it("installs only chromium before running e2e", () => {
      assertOrder(block, [
        "playwright install --with-deps chromium",
        /run:\s*pnpm test:e2e$/m,
      ]);
    });

    it("uploads test-results on failure", () => {
      expect(block, "job e2e").toMatch(/actions\/upload-artifact@v\d+/);
      expect(block).toMatch(/if:\s*failure\(\)/);
      expect(block).toContain("test-results");
    });
  });
});
