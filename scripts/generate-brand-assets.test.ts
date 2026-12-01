// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  encodeIco,
  readIcoEntries,
  readPngSize,
} from "./generate-brand-assets";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// Signature plus an IHDR chunk header; enough for the size readers.
function fakePng(width: number, height: number, extra = 0): Buffer {
  const bytes = Buffer.alloc(33 + extra);
  Buffer.from(PNG_SIGNATURE).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12, "ascii");
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}

describe("readPngSize", () => {
  it("SM-4.2 reads width and height from the IHDR chunk", () => {
    expect(readPngSize(fakePng(1200, 630))).toEqual({ width: 1200, height: 630 });
    expect(readPngSize(fakePng(180, 180))).toEqual({ width: 180, height: 180 });
  });

  it("rejects bytes that are not a PNG", () => {
    expect(() => readPngSize(Buffer.from("not a png at all, really......"))).toThrow(
      /PNG/,
    );
  });
});

describe("encodeIco", () => {
  const images = [16, 32, 48].map((size) => ({
    size,
    png: fakePng(size, size, size),
  }));
  const ico = encodeIco(images);

  it("SM-4.2 writes the 6-byte ICONDIR header for n images", () => {
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
  });

  it("writes 16-byte entries with size, planes, bpp, length and offset", () => {
    let offset = 6 + 3 * 16;
    images.forEach(({ size, png }, i) => {
      const at = 6 + i * 16;
      expect(ico.readUInt8(at)).toBe(size);
      expect(ico.readUInt8(at + 1)).toBe(size);
      expect(ico.readUInt16LE(at + 4)).toBe(1);
      expect(ico.readUInt16LE(at + 6)).toBe(32);
      expect(ico.readUInt32LE(at + 8)).toBe(png.length);
      expect(ico.readUInt32LE(at + 12)).toBe(offset);
      offset += png.length;
    });
    expect(ico.length).toBe(offset);
  });

  it("embeds each PNG verbatim at its offset", () => {
    for (const entry of readIcoEntries(ico)) {
      const embedded = ico.subarray(entry.offset, entry.offset + entry.bytes);
      expect(readPngSize(embedded)).toEqual({
        width: entry.width,
        height: entry.height,
      });
    }
  });
});

describe("readIcoEntries", () => {
  it("SM-4.2 lists the 16, 32 and 48 px PNG entries in order", () => {
    const ico = encodeIco(
      [16, 32, 48].map((size) => ({ size, png: fakePng(size, size) })),
    );
    expect(readIcoEntries(ico).map((e) => [e.width, e.height, e.isPng])).toEqual(
      [
        [16, 16, true],
        [32, 32, true],
        [48, 48, true],
      ],
    );
  });

  it("reads a width byte of 0 as 256 and rejects a non-ICO header", () => {
    const ico = encodeIco([{ size: 256, png: fakePng(256, 256) }]);
    expect(readIcoEntries(ico)[0]).toMatchObject({ width: 256, height: 256 });
    expect(() => readIcoEntries(Buffer.alloc(8))).toThrow(/ICO/);
  });
});
