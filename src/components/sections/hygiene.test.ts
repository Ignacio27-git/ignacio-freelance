// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("./", import.meta.url);
const contentDir = new URL("../../content/", import.meta.url);
const sections = readdirSync(dir)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ file, text: readFileSync(new URL(file, dir), "utf8") }));
// HP-4.b: the new copy modules follow the same hygiene as the sections.
const copyModules = [
  "about.ts",
  "final-cta.ts",
  "footer.ts",
  "legal/notice.ts",
  "legal/privacy.ts",
  "problem.ts",
  "process.ts",
  "projects.ts",
  "services.ts",
].map((file) => ({
  file,
  text: readFileSync(new URL(file, contentDir), "utf8"),
}));
// LP-9.a: the legal renderer follows the same hygiene as the sections.
const legalComponents = ["LegalPage.tsx"].map((file) => ({
  file,
  text: readFileSync(new URL(`../legal/${file}`, dir), "utf8"),
}));
const sources = [...sections, ...copyModules, ...legalComponents];

describe("section hygiene", () => {
  it("finds the sections", () => {
    expect(sections.map((s) => s.file).sort()).toEqual([
      "About.tsx",
      "FinalCta.tsx",
      "Footer.tsx",
      "Hero.tsx",
      "Problem.tsx",
      "Process.tsx",
      "Projects.tsx",
      "Services.tsx",
      "WhatsAppDock.tsx",
    ]);
    expect(legalComponents.map((s) => s.file)).toEqual(["LegalPage.tsx"]);
    expect(copyModules.map((s) => s.file)).toEqual([
      "about.ts",
      "final-cta.ts",
      "footer.ts",
      "legal/notice.ts",
      "legal/privacy.ts",
      "problem.ts",
      "process.ts",
      "projects.ts",
      "services.ts",
    ]);
  });

  it("uses no hard-coded hex colours", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });

  it("never suppresses the focus outline", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/outline-none|outline:\s*none|outline-0/);
    }
  });

  it("stays a Server Component without browser APIs", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/use client|window\.|document\./);
    }
  });

  it("holds no raw contact links or phone literals", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/wa\.me|tel:|\d{9,}/);
    }
  });

  it("MD-2.a has no reveal logic or negative tabindex", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(
        /IntersectionObserver|tabindex="-1"|tabIndex=\{-1\}|tabIndex:\s*-1/,
      );
    }
  });
});
