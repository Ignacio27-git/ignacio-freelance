// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("./", import.meta.url);
const sources = readdirSync(dir)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ file, text: readFileSync(new URL(file, dir), "utf8") }));

describe("UA-6 atom hygiene", () => {
  it("finds the nine atoms", () => {
    expect(sources.map((s) => s.file).sort()).toEqual([
      "Button.tsx",
      "FloatingLink.tsx",
      "Heading.tsx",
      "Icon.tsx",
      "JsonLd.tsx",
      "Link.tsx",
      "Monogram.tsx",
      "Text.tsx",
      "WhatsAppGlyph.tsx",
    ]);
  });

  it("UA-6.a uses no hard-coded hex colours", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });

  it("UA-6.a never suppresses the focus outline", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/outline-none|outline:\s*none|outline-0/);
    }
  });

  it("DT-2.b uses no weight 600", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/font-semibold|font-\[600\]|\b600\b/);
    }
  });

  it("uses no client-only APIs", () => {
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/use client|window\.|document\./);
    }
  });
});
