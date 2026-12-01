// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contact } from "@/config/contact";

const root = fileURLToPath(new URL("../../", import.meta.url));
const srcDir = join(root, "src");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const sources = walk(srcDir)
  .filter((abs) => /\.tsx?$/.test(abs) && !/\.test\.tsx?$/.test(abs))
  .map((abs) => ({
    path: relative(srcDir, abs).replaceAll("\\", "/"),
    text: readFileSync(abs, "utf8"),
  }));

describe("CR contact redirect contract", () => {
  it("CR-9.c ships no _redirects file and no next.config redirects", () => {
    expect(existsSync(join(root, "public/_redirects"))).toBe(false);
    const configs = ["next.config.ts", "next.config.mjs", "next.config.js"]
      .map((file) => join(root, file))
      .filter((path) => existsSync(path));
    expect(configs.length).toBeGreaterThan(0);
    for (const path of configs) {
      expect(readFileSync(path, "utf8"), path).not.toMatch(/redirects/);
    }
  });

  it("CR-3 calls location.replace only in schedule-redirect.ts", () => {
    const callers = sources
      .filter(({ text }) => /location\.replace\(/.test(text))
      .map(({ path }) => path);
    expect(callers).toEqual(["components/contact/schedule-redirect.ts"]);
  });

  it("CR-1 has exactly the route folders named by contact.routes", () => {
    const folders = Object.values(contact.routes).map((r) => r.replace(/^\//, ""));
    expect([...folders].sort()).toEqual(["llamar", "whatsapp"]);
    for (const folder of folders) {
      expect(existsSync(join(srcDir, "app", folder, "page.tsx")), folder).toBe(
        true,
      );
    }
  });

  it("CR-9 adds no Cloudflare beacon reference to the source", () => {
    const offenders = sources
      .filter(({ text }) => /cloudflareinsights/i.test(text))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });
});
