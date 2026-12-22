// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { hero } from "@/content/hero";
import { seo } from "@/content/seo";
import {
  DESK,
  readIcoEntries,
  readPngSize,
} from "../../scripts/generate-brand-assets";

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

/** Lowercases a hex literal and expands the 3-digit form. */
function normalizeHex(hex: string): string {
  const lower = hex.toLowerCase();
  return lower.length === 4
    ? `#${lower[1]}${lower[1]}${lower[2]}${lower[2]}${lower[3]}${lower[3]}`
    : lower;
}

/** Parses the `--color-<name>: #hex` declarations of the @theme block. */
function paletteFromCss(css: string): Map<string, string> {
  const palette = new Map<string, string>();
  for (const m of css.matchAll(/--color-([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
    palette.set(m[1]!, normalizeHex(m[2]!));
  }
  return palette;
}

/**
 * Hex literals (comments included) that are not in the palette. Only hex is
 * checked: `none`, `currentColor`, named values and `rgba()` are not flagged.
 * `#000` is the explicit allowlist entry (shadow flood in og-card.svg).
 */
function foreignHex(source: string, palette: ReadonlySet<string>): string[] {
  const ALLOWED = new Set(["#000000"]);
  return [...source.matchAll(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])|#[0-9a-fA-F]{3}(?![0-9a-fA-F])/g)]
    .map((m) => normalizeHex(m[0]))
    .filter((hex) => !palette.has(hex) && !ALLOWED.has(hex));
}

describe("Brand palette guard (SM-4.6)", () => {
  const css = readFileSync(resolve(APP, "globals.css"), "utf8");
  const palette = paletteFromCss(css);
  const paletteSet = new Set(palette.values());
  const RETIRED = [
    "#2c3a35", "#222e2a", "#43534d", "#f2f5f3", "#b9c6c0", "#fbfbf8",
    "#e2e4de", "#151515", "#545e5a", "#1f5a46", "#174536", "#8fd1b5",
  ];
  const sources: Record<string, string> = {
    "src/app/icon.svg": readFileSync(resolve(APP, "icon.svg"), "utf8"),
    "assets/brand/og-card.svg": readFileSync(
      resolve(ROOT, "assets/brand/og-card.svg"),
      "utf8",
    ),
    "DESK constant": DESK,
  };

  it("BPG-1 only uses hex colours that belong to the @theme palette", () => {
    expect(palette.size).toBe(13);
    for (const [name, source] of Object.entries(sources)) {
      expect(foreignHex(source, paletteSet), name).toEqual([]);
    }
  });

  it("BPG-1 keeps DESK equal to the desk token", () => {
    expect(normalizeHex(DESK)).toBe(palette.get("desk"));
  });

  it("BPG-2 carries none of the retired green hex values", () => {
    for (const [name, source] of Object.entries(sources)) {
      const found = RETIRED.filter((hex) => source.toLowerCase().includes(hex));
      expect(found, name).toEqual([]);
    }
  });

  it("BPG-3 bites: a hex outside the palette is reported", () => {
    expect(foreignHex('fill="#123456" stroke="#F0A"', paletteSet)).toEqual([
      "#123456",
      "#ff00aa",
    ]);
  });

  it("BPG-4 ignores non-hex colour usage", () => {
    expect(
      foreignHex(
        'fill="none" stroke="currentColor" flood-color="rgba(0,0,0,.3)"',
        paletteSet,
      ),
    ).toEqual([]);
  });

  // Limitation: rasters (opengraph-image.png, apple-icon.png, favicon.ico) are
  // not inspected. Their freshness is enforced by regenerating them in the same
  // commit as the sources and by the visual check recorded in verify.
});
