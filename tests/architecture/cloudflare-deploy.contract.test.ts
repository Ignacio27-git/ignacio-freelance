// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..", "..");
const HEADERS_PATH = "public/_headers";
const WORKFLOW_PATH = ".github/workflows/ci.yml";
const SELF_PATH = "tests/architecture/cloudflare-deploy.contract.test.ts";

const MAX_LINE_LENGTH = 2000;
const MAX_RULES = 100;
const ONE_YEAR_SECONDS = 31536000;

function readText(relativePath: string): string {
  const absolute = resolve(ROOT, relativePath);
  if (!existsSync(absolute)) return "";
  return readFileSync(absolute, "utf8").replace(/\r\n/g, "\n");
}

type HeaderRules = Map<string, Map<string, string>>;

interface ParsedHeaders {
  rules: HeaderRules;
  malformed: string[];
}

// Cloudflare Pages `_headers` format: unindented line = path rule, indented
// `Name: value` lines belong to the latest rule. Names are lowercased.
function parseHeaders(text: string): ParsedHeaders {
  const rules: HeaderRules = new Map();
  const malformed: string[] = [];
  let current: Map<string, string> | undefined;
  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = new Map();
      rules.set(line.trim(), current);
      continue;
    }
    const colon = line.indexOf(":");
    if (current === undefined || colon === -1) {
      malformed.push(line);
      continue;
    }
    current.set(
      line.slice(0, colon).trim().toLowerCase(),
      line.slice(colon + 1).trim(),
    );
  }
  return { rules, malformed };
}

function listFiles(relativeDir: string): string[] {
  const absolute = resolve(ROOT, relativeDir);
  if (!existsSync(absolute)) return [];
  const found: string[] = [];
  for (const entry of readdirSync(absolute)) {
    const child = resolve(absolute, entry);
    if (statSync(child).isDirectory()) {
      found.push(...listFiles(relative(ROOT, child)));
    } else {
      found.push(relative(ROOT, child).replace(/\\/g, "/"));
    }
  }
  return found;
}

const headersText = readText(HEADERS_PATH);
const { rules, malformed } = parseHeaders(headersText);
const globalRule = rules.get("/*");
const staticRule = rules.get("/_next/static/*");
const ALIAS_RULE = "https://ignacio-freelance.pages.dev/*";
const aliasRule = rules.get(ALIAS_RULE);
const workflow = readText(WORKFLOW_PATH);

describe("Cloudflare deploy contract", () => {
  describe("REQ-CF-01 public/_headers is valid for Cloudflare Pages", () => {
    it("exists and is non-empty", () => {
      expect(headersText, `${HEADERS_PATH} is missing or empty`).not.toBe("");
    });

    it("has no malformed lines", () => {
      expect(headersText, HEADERS_PATH).not.toBe("");
      expect(malformed).toEqual([]);
    });

    it("respects Cloudflare limits (<=100 rules, lines <=2000 chars)", () => {
      expect(rules.size, "rule count").toBeGreaterThan(0);
      expect(rules.size).toBeLessThanOrEqual(MAX_RULES);
      const longest = Math.max(
        ...headersText.split("\n").map((line) => line.length),
      );
      expect(longest).toBeLessThanOrEqual(MAX_LINE_LENGTH);
    });
  });

  describe("REQ-CF-02 global rule block", () => {
    it("defines the confirmed security headers under /*", () => {
      expect(globalRule, "missing /* rule").toBeDefined();
      expect(globalRule?.has("x-robots-tag")).toBe(false);
      expect(globalRule?.get("x-content-type-options")).toBe("nosniff");
      expect(globalRule?.get("referrer-policy")).toBe(
        "strict-origin-when-cross-origin",
      );
      expect(globalRule?.get("x-frame-options")).toBe("DENY");
      expect(globalRule?.get("permissions-policy")).toBe(
        "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      );
      expect(globalRule?.has("content-security-policy")).toBe(true);
    });
  });

  describe("R1.2a noindex is scoped to the pages.dev alias (D-49)", () => {
    it("sets noindex only under the alias rule line", () => {
      expect(aliasRule, `missing ${ALIAS_RULE} rule`).toBeDefined();
      expect(aliasRule?.get("x-robots-tag")).toBe("noindex");
      expect(aliasRule?.size).toBe(1);
    });

    it("sets X-Robots-Tag in no other rule block (Cloudflare rules are additive)", () => {
      const setters = [...rules.entries()]
        .filter(([, headers]) => headers.has("x-robots-tag"))
        .map(([path]) => path);
      expect(setters).toEqual([ALIAS_RULE]);
    });
  });

  describe("REQ-CF-03 exclusions", () => {
    it("limits the CSP to frame-ancestors only", () => {
      expect(globalRule, "missing /* rule").toBeDefined();
      expect(globalRule?.get("content-security-policy")).toBe(
        "frame-ancestors 'none'",
      );
    });

    it("never sets Strict-Transport-Security", () => {
      expect(headersText, HEADERS_PATH).not.toBe("");
      expect(headersText.toLowerCase()).not.toContain(
        "strict-transport-security",
      );
    });
  });

  describe("REQ-CF-04 static asset caching", () => {
    it("marks /_next/static/* as public, immutable, max-age >= 1 year", () => {
      expect(staticRule, "missing /_next/static/* rule").toBeDefined();
      const cache = staticRule?.get("cache-control") ?? "";
      expect(cache).toContain("public");
      expect(cache).toContain("immutable");
      const maxAge = /max-age=(\d+)/.exec(cache);
      expect(Number(maxAge?.[1] ?? 0)).toBeGreaterThanOrEqual(ONE_YEAR_SECONDS);
    });

    it("never applies immutable caching under /*", () => {
      expect(globalRule, "missing /* rule").toBeDefined();
      expect(globalRule?.get("cache-control") ?? "").not.toContain("immutable");
    });
  });

  describe("REQ-CF-05 no framework-level headers or redirects", () => {
    it("does not use public/_redirects", () => {
      expect(existsSync(resolve(ROOT, "public/_redirects"))).toBe(false);
    });

    it("keeps next.config.ts free of headers() and redirects()", () => {
      const config = readText("next.config.ts");
      expect(config, "next.config.ts").not.toBe("");
      expect(config).not.toMatch(/\bheaders\s*\(/);
      expect(config).not.toMatch(/\bredirects\s*\(/);
    });
  });

  describe("REQ-CF-06 no deploy coupling in CI", () => {
    it("has no Cloudflare deploy step or secret", () => {
      expect(workflow, WORKFLOW_PATH).not.toBe("");
      expect(workflow).not.toMatch(/cloudflare\/pages-action/i);
      expect(workflow).not.toMatch(/wrangler/i);
      expect(workflow).not.toMatch(/pages (deploy|publish)/i);
      expect(workflow).not.toContain("CLOUDFLARE_");
      expect(workflow).not.toMatch(/secrets\.CLOUDFLARE/i);
    });

    it("still defines the checks and e2e jobs", () => {
      expect(workflow).toMatch(/^ {2}checks:/m);
      expect(workflow).toMatch(/^ {2}e2e:/m);
    });
  });

  describe("REQ-CF-07 secrets hygiene", () => {
    it("keeps .env.example to variable names only", () => {
      const envExample = readText(".env.example");
      expect(envExample, ".env.example").not.toBe("");
      const entries = envExample
        .split("\n")
        .filter((line) => line.trim() !== "" && !line.startsWith("#"));
      for (const entry of entries) {
        expect(entry, `value in .env.example: ${entry}`).toMatch(
          /^[A-Z0-9_]+=$/,
        );
      }
    });

    it("keeps local env files gitignored", () => {
      const lines = readText(".gitignore").split("\n");
      // `.env.*` (with `!.env.example`) is the repo's current pattern.
      expect(
        lines.some((line) =>
          [".env.local", ".env*.local", ".env.*"].includes(line.trim()),
        ),
      ).toBe(true);
      expect(lines).toContain("!.env.example");
    });
  });

  describe("REQ-CF-08 no token-like values in tracked text", () => {
    const targets = [
      ".env.example",
      "next.config.ts",
      "package.json",
      ...listFiles(".github"),
      ...listFiles("docs"),
      ...listFiles("tests"),
      ...listFiles("public"),
      ...listFiles("src"),
    ].filter((file) => file !== SELF_PATH);

    // Binary assets under public/ are not text; skip them.
    const textTargets = targets.filter(
      (file) => !/\.(png|jpe?g|webp|avif|gif|ico|woff2?|pdf)$/i.test(file),
    );

    const secretLine = /token|secret|api[_-]?key/i;
    const longToken = /[A-Za-z0-9_-]{40}/;

    it("scans a non-empty set of files, excluding this test", () => {
      expect(textTargets.length).toBeGreaterThan(5);
      expect(textTargets).not.toContain(SELF_PATH);
      expect(textTargets).toContain("package.json");
    });

    it("finds no Web Analytics beacon token, bearer token or 40-char secret", () => {
      const offenders: string[] = [];
      for (const file of textTargets) {
        const text = readText(file);
        if (/"token"\s*:\s*"[0-9a-f]{32}"/i.test(text)) {
          offenders.push(`${file}: beacon token`);
        }
        if (/Bearer\s+[A-Za-z0-9._~+/=-]{20,}/.test(text)) {
          offenders.push(`${file}: bearer token`);
        }
        if (/cloudflareinsights\.com\/beacon/i.test(text)) {
          offenders.push(`${file}: hardcoded beacon script`);
        }
        for (const line of text.split("\n")) {
          if (secretLine.test(line) && longToken.test(line)) {
            offenders.push(`${file}: long token-like value`);
          }
        }
      }
      expect(offenders).toEqual([]);
    });
  });

  describe("REQ-CF-09 toolchain sources read by Cloudflare Pages", () => {
    it("pins pnpm via packageManager and Node via .nvmrc", () => {
      const pkg = JSON.parse(readText("package.json")) as {
        packageManager: string;
      };
      expect(pkg.packageManager).toBe("pnpm@11.25.0");
      expect(readText(".nvmrc").trim()).toBe("22");
    });
  });
});
