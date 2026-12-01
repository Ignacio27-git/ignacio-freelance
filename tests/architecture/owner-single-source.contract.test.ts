// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { owner } from "@/config/owner";

const srcDir = fileURLToPath(new URL("../../src/", import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const files = walk(srcDir)
  .map((abs) => ({
    path: relative(srcDir, abs).replaceAll("\\", "/"),
    abs,
  }))
  .filter(({ path }) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))
  .map(({ path, abs }) => ({ path, text: readFileSync(abs, "utf8") }));

const values = [
  owner.name,
  owner.nif,
  owner.email,
  ...Object.values(owner.address),
];

describe("OI-1.c owner single source", () => {
  it("scans the application source", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it("keeps every owner identity value in src/config/owner.ts only", () => {
    const offenders = files
      .filter(({ path }) => path !== "config/owner.ts")
      .filter(({ text }) => values.some((value) => text.includes(value)))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it("finds the values inside the owner config itself", () => {
    const own = files.find(({ path }) => path === "config/owner.ts");
    expect(own).toBeDefined();
    for (const value of values) expect(own?.text).toContain(value);
  });
});
