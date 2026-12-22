// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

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

const PHONE_LITERAL =
  /\+\d{6,}|\b[6-9]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b|\b\d{9,}\b/;

// Vendor SVG path data (simple-icons, unaltered) contains digit runs that
// look like phone numbers; it holds no contact data.
const PATH_DATA_FILES = ["components/atoms/WhatsAppGlyph.tsx"];

describe("CL-1.c contact single source", () => {
  it("scans the application source", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it("keeps phone-number literals in src/config/contact.ts only", () => {
    const offenders = files
      .filter(({ path }) => path !== "config/contact.ts")
      .filter(({ path }) => !PATH_DATA_FILES.includes(path))
      .filter(({ text }) => PHONE_LITERAL.test(text))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it("defines each link builder only in src/lib/contact-links.ts", () => {
    for (const name of ["buildWhatsAppUrl", "buildTelHref"]) {
      const definers = files
        .filter(({ text }) =>
          new RegExp(`(function|const)\\s+${name}\\b`).test(text),
        )
        .map(({ path }) => path);
      expect(definers, name).toEqual(["lib/contact-links.ts"]);
    }
  });
});
