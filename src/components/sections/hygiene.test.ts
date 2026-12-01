// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("./", import.meta.url);
const sources = readdirSync(dir)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ file, text: readFileSync(new URL(file, dir), "utf8") }));

describe("section hygiene", () => {
  it("finds the sections", () => {
    expect(sources.map((s) => s.file).sort()).toEqual([
      "Hero.tsx",
      "WhatsAppDock.tsx",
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
