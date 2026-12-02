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
  "contact-redirect.ts",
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
// CR-6: the interstitial body is a Server Component too. `ContactRedirect.tsx`
// ("use client") and `schedule-redirect.ts` (window/document) are excluded on
// purpose: they are the only browser-side files of the contact redirect.
const contactComponents = ["ContactInterstitial.tsx"].map((file) => ({
  file,
  text: readFileSync(new URL(`../contact/${file}`, dir), "utf8"),
}));
// HO-9: the dock handoff island. The "use client" island and its helper
// (IntersectionObserver, ResizeObserver, document) are exempt from the
// Server Component and observer bans on purpose: they are the only browser
// side of the dock. Every other ban still applies to them.
const dockDir = new URL("../dock/", import.meta.url);
const dockSources = readdirSync(dockDir)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ file, text: readFileSync(new URL(file, dockDir), "utf8") }));
const sources = [
  ...sections,
  ...copyModules,
  ...legalComponents,
  ...contactComponents,
];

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
    expect(contactComponents.map((s) => s.file)).toEqual([
      "ContactInterstitial.tsx",
    ]);
    expect(dockSources.map((s) => s.file).sort()).toEqual([
      "DockHandoff.tsx",
      "observe-handoff.ts",
    ]);
    expect(copyModules.map((s) => s.file)).toEqual([
      "about.ts",
      "contact-redirect.ts",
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

  it("HO-9.a the dock island keeps the colour, outline and contact bans", () => {
    for (const { file, text } of dockSources) {
      expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(text, file).not.toMatch(/outline-none|outline:\s*none|outline-0/);
      expect(text, file).not.toMatch(/wa\.me|tel:|\d{9,}/);
      expect(text, file).not.toMatch(/tabindex="-1"|tabIndex=\{-1\}|tabIndex:\s*-1/);
    }
  });

  it("HO-9.a only the dock island may use client code or observers", () => {
    const clientFiles = [...sources, ...dockSources]
      .filter(({ text }) => /use client|IntersectionObserver/.test(text))
      .map(({ file }) => file);
    expect(clientFiles.sort()).toEqual(["DockHandoff.tsx", "observe-handoff.ts"]);
  });
});
