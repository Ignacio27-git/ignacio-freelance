// @vitest-environment node
import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";

const MAX_BYTES = 150 * 1024;

/** Reads the pixel size from the VP8, VP8L or VP8X chunk of a WebP file. */
function webpSize(buf: Buffer): { width: number; height: number } {
  const kind = buf.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (kind === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (kind === "VP8 ") {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  throw new Error(`Unknown WebP chunk ${kind}`);
}

describe("project screenshots", () => {
  it.each(projects.items.map((item) => item.id))(
    "PJ-4.a %s is a valid 4:3 webp under 150 KB",
    (id) => {
      const url = new URL(`../../public/projects/${id}.webp`, import.meta.url);
      const buf = readFileSync(url);
      expect(buf.toString("ascii", 0, 4)).toBe("RIFF");
      expect(buf.toString("ascii", 8, 12)).toBe("WEBP");
      expect(statSync(url).size).toBeLessThan(MAX_BYTES);
      const { width, height } = webpSize(buf);
      expect({ width, height }).toEqual({ width: 1200, height: 900 });
      expect(Math.abs(width / height - 4 / 3)).toBeLessThan((4 / 3) * 0.005);
    },
  );
});

describe("about portrait", () => {
  it("AB-4.a is a valid 4:5 webp of 800x1000 under 150 KB", () => {
    const url = new URL("../../public/about/ignacio.webp", import.meta.url);
    const buf = readFileSync(url);
    expect(buf.toString("ascii", 0, 4)).toBe("RIFF");
    expect(buf.toString("ascii", 8, 12)).toBe("WEBP");
    expect(statSync(url).size).toBeLessThan(MAX_BYTES);
    const { width, height } = webpSize(buf);
    expect({ width, height }).toEqual({ width: 800, height: 1000 });
    expect(Math.abs(width / height - 4 / 5)).toBeLessThan((4 / 5) * 0.005);
  });
});
