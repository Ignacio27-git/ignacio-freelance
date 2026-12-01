// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { hero } from "@/content/hero";
import { seo } from "@/content/seo";
import { readIcoEntries, readPngSize } from "../../scripts/generate-brand-assets";

const ROOT = resolve(__dirname, "..", "..");
const APP = resolve(ROOT, "src/app");
const OG_MAX_BYTES = 300 * 1024;

const FILES = [
  "opengraph-image.png",
  "opengraph-image.alt.txt",
  "icon.svg",
  "favicon.ico",
  "apple-icon.png",
] as const;

const file = (name: string) => resolve(APP, name);
const bytes = (name: string) => readFileSync(file(name));

describe("Brand assets contract (SM-4)", () => {
  it("SM-4.1 ships the five metadata files under src/app", () => {
    for (const name of FILES) {
      expect(existsSync(file(name)), `missing src/app/${name}`).toBe(true);
    }
  });

  it("SM-3.1 keeps the OG card at 1200x630 PNG under 300 KB", () => {
    expect(readPngSize(bytes("opengraph-image.png"))).toEqual({
      width: 1200,
      height: 630,
    });
    expect(statSync(file("opengraph-image.png")).size).toBeLessThan(OG_MAX_BYTES);
  });

  it("SM-4.2 keeps the touch icon at 180x180 PNG", () => {
    expect(readPngSize(bytes("apple-icon.png"))).toEqual({
      width: 180,
      height: 180,
    });
  });

  it("SM-4.2 keeps favicon.ico as PNG entries at 16, 32 and 48 px", () => {
    const entries = readIcoEntries(bytes("favicon.ico"));
    expect(entries.map((e) => [e.width, e.height])).toEqual([
      [16, 16],
      [32, 32],
      [48, 48],
    ]);
    for (const entry of entries) {
      expect(entry.isPng).toBe(true);
      const png = bytes("favicon.ico").subarray(
        entry.offset,
        entry.offset + entry.bytes,
      );
      expect(readPngSize(png)).toEqual({
        width: entry.width,
        height: entry.height,
      });
    }
  });

  it("SM-4.2 keeps icon.svg a square, font-free IJ monogram", () => {
    const svg = bytes("icon.svg").toString("utf8");
    expect(svg).toMatch(/<svg[^>]*viewBox="0 0 64 64"/);
    expect(svg).toContain("<title>IJ</title>");
    expect(svg).not.toMatch(/<text[\s>]/);
    expect(svg).not.toMatch(/font-family/);
  });

  it("SM-3.1 keeps the OG alt text equal to the copy module and phone-free", () => {
    const alt = bytes("opengraph-image.alt.txt").toString("utf8").trim();
    expect(alt).toBe(seo.ogImageAlt);
    expect(alt).not.toMatch(/\d{3}/);
  });

  it("SM-4.3 keeps the card source free of the phone number and names the owner", () => {
    const card = readFileSync(resolve(ROOT, "assets/brand/og-card.svg"), "utf8");
    expect(card).toContain(hero.name);
    expect(card).toContain("Webs y automatizaciones");
    const shownText = [...card.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(
      (match) => match[1],
    );
    expect(shownText).toEqual(["IJ", hero.name, "Webs y automatizaciones"]);
    expect(card).not.toMatch(/<image[\s>]/);
  });

  it("SM-4.5 ships no web manifest", () => {
    const names = readdirSync(APP);
    expect(names.filter((n) => /manifest/i.test(n))).toEqual([]);
    expect(existsSync(resolve(ROOT, "public/manifest.json"))).toBe(false);
    expect(existsSync(resolve(ROOT, "public/site.webmanifest"))).toBe(false);
  });

  it("SM-4.4 wires the generator to `pnpm assets:brand` with no new dependency", () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.scripts["assets:brand"]).toBe(
      "node --experimental-strip-types scripts/generate-brand-assets.ts",
    );
    for (const dep of ["sharp", "png-to-ico", "@fontsource/hanken-grotesk"]) {
      expect(pkg.dependencies).not.toHaveProperty(dep);
      expect(pkg.devDependencies).not.toHaveProperty(dep);
    }
  });
});
