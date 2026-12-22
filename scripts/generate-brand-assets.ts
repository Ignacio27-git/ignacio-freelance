// Dev-only generator for the committed brand binaries (SM-4.4). Run it with
// `pnpm assets:brand` on a machine with network access: it renders the SVG
// sources with the installed Playwright Chromium and writes
//   src/app/opengraph-image.png  1200x630 share card
//   src/app/apple-icon.png       180x180 touch icon
//   src/app/favicon.ico          16/32/48 px PNG-embedded ICO
// It never runs in CI or at runtime. Keep this file free of TypeScript-only
// runtime syntax (enums, parameter properties): Node strips types, nothing more.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const ICONDIR_BYTES = 6;
const ICONDIRENTRY_BYTES = 16;

export type IcoImage = { size: number; png: Uint8Array };
export type IcoEntry = {
  width: number;
  height: number;
  bytes: number;
  offset: number;
  isPng: boolean;
};

/** Width and height from the IHDR chunk of a PNG. */
export function readPngSize(png: Uint8Array): { width: number; height: number } {
  const buffer = Buffer.from(png.buffer, png.byteOffset, png.byteLength);
  if (
    buffer.length < 24 ||
    !buffer.subarray(0, 8).equals(PNG_SIGNATURE) ||
    buffer.toString("ascii", 12, 16) !== "IHDR"
  ) {
    throw new Error("Not a PNG: missing signature or IHDR chunk");
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

/** An ICO whose entries are PNG images (supported since Windows Vista). */
export function encodeIco(images: IcoImage[]): Buffer {
  const header = Buffer.alloc(ICONDIR_BYTES + ICONDIRENTRY_BYTES * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const at = ICONDIR_BYTES + index * ICONDIRENTRY_BYTES;
    // A size of 256 is stored as 0 by the format.
    header.writeUInt8(size >= 256 ? 0 : size, at);
    header.writeUInt8(size >= 256 ? 0 : size, at + 1);
    header.writeUInt8(0, at + 2); // palette colours
    header.writeUInt8(0, at + 3); // reserved
    header.writeUInt16LE(1, at + 4); // colour planes
    header.writeUInt16LE(32, at + 6); // bits per pixel
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => Buffer.from(png))]);
}

/** The directory entries of an ICO, with the embedded-PNG flag per entry. */
export function readIcoEntries(ico: Uint8Array): IcoEntry[] {
  const buffer = Buffer.from(ico.buffer, ico.byteOffset, ico.byteLength);
  if (
    buffer.length < ICONDIR_BYTES ||
    buffer.readUInt16LE(0) !== 0 ||
    buffer.readUInt16LE(2) !== 1
  ) {
    throw new Error("Not an ICO: bad ICONDIR header");
  }
  const count = buffer.readUInt16LE(4);
  const entries: IcoEntry[] = [];
  for (let index = 0; index < count; index += 1) {
    const at = ICONDIR_BYTES + index * ICONDIRENTRY_BYTES;
    const bytes = buffer.readUInt32LE(at + 8);
    const offset = buffer.readUInt32LE(at + 12);
    entries.push({
      width: buffer.readUInt8(at) || 256,
      height: buffer.readUInt8(at + 1) || 256,
      bytes,
      offset,
      isPng: buffer.subarray(offset, offset + 8).equals(PNG_SIGNATURE),
    });
  }
  return entries;
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OG_CARD_SVG = resolve(ROOT, "assets/brand/og-card.svg");
const ICON_SVG = resolve(ROOT, "src/app/icon.svg");
const APP_DIR = resolve(ROOT, "src/app");

export const DESK = "#212833";
const MAX_OG_BYTES = 300 * 1024;
const FONT_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;800&display=block";
const FONT_CHECKS = ['500 40px "Hanken Grotesk"', '800 80px "Hanken Grotesk"'];

function html(body: string, css: string, head = ""): string {
  return `<!doctype html><html><head><meta charset="utf-8">${head}<style>html,body{margin:0;padding:0}svg{display:block}${css}</style></head><body>${body}</body></html>`;
}

async function main(): Promise<void> {
  const { chromium } = await import("@playwright/test");
  const ogSvg = readFileSync(OG_CARD_SVG, "utf8");
  const iconSvg = readFileSync(ICON_SVG, "utf8");
  const browser = await chromium.launch();
  try {
    // 1. Share card: needs Hanken Grotesk, so load it and refuse to fall back.
    const card = await browser.newPage({
      viewport: { width: 1200, height: 630 },
    });
    await card.setContent(
      html(ogSvg, "", `<link rel="stylesheet" href="${FONT_CSS_URL}">`),
      { waitUntil: "networkidle" },
    );
    await card.evaluate(async (checks: string[]) => {
      await Promise.all(checks.map((font) => document.fonts.load(font)));
    }, FONT_CHECKS);
    const missing = await card.evaluate(
      (checks: string[]) => checks.filter((font) => !document.fonts.check(font)),
      FONT_CHECKS,
    );
    if (missing.length > 0) {
      throw new Error(
        `Hanken Grotesk did not load from Google Fonts (${missing.join(", ")}); check the network and retry. No asset was written.`,
      );
    }
    const og = await card.screenshot({
      type: "png",
      clip: { x: 0, y: 0, width: 1200, height: 630 },
    });
    if (og.length >= MAX_OG_BYTES) {
      throw new Error(
        `OG image is ${og.length} bytes, limit is ${MAX_OG_BYTES}`,
      );
    }

    // 2. Transparent monogram rasters for the ICO (no font, no network).
    const icoImages: IcoImage[] = [];
    for (const size of [16, 32, 48]) {
      const tile = await browser.newPage({
        viewport: { width: size, height: size },
      });
      await tile.setContent(
        html(iconSvg, `svg{width:${size}px;height:${size}px}`),
      );
      icoImages.push({
        size,
        png: await tile.screenshot({ type: "png", omitBackground: true }),
      });
      await tile.close();
    }

    // 3. Touch icon: iOS ignores alpha, so sit the monogram on an opaque desk square.
    const touch = await browser.newPage({
      viewport: { width: 180, height: 180 },
    });
    await touch.setContent(
      html(
        iconSvg,
        `body{width:180px;height:180px;background:${DESK};display:grid;place-items:center}svg{width:132px;height:132px}`,
      ),
    );
    const apple = await touch.screenshot({ type: "png" });

    mkdirSync(APP_DIR, { recursive: true });
    writeFileSync(resolve(APP_DIR, "opengraph-image.png"), og);
    writeFileSync(resolve(APP_DIR, "favicon.ico"), encodeIco(icoImages));
    writeFileSync(resolve(APP_DIR, "apple-icon.png"), apple);
    console.log(
      `brand assets written: og ${og.length} B, apple ${apple.length} B, ico ${icoImages.map((i) => i.size).join("/")} px`,
    );
  } finally {
    await browser.close();
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
