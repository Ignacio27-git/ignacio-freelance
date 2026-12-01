import { describe, expect, it } from "vitest";
import { contrastRatio, hexToRgb, meets, relativeLuminance } from "@/lib/contrast";

describe("contrast helpers", () => {
  it("parses 6-digit and 3-digit hex colours", () => {
    expect(hexToRgb("#2c3a35")).toEqual([44, 58, 53]);
    expect(hexToRgb("#fff")).toEqual([255, 255, 255]);
  });

  it("rejects malformed hex values", () => {
    expect(() => hexToRgb("2c3a35")).toThrow();
    expect(() => hexToRgb("#12345")).toThrow();
  });

  it("computes relative luminance bounds", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
  });

  it("DT-8.c: black on white is 21 and white on white is 1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 2);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 2);
  });

  it("is symmetric regardless of argument order", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 2);
  });

  it("DT-8.b: #777 on #888 fails the 4.5 threshold", () => {
    expect(meets("#777777", "#888888", 4.5)).toBe(false);
  });

  it("passes when the ratio reaches the threshold", () => {
    expect(meets("#000000", "#ffffff", 4.5)).toBe(true);
  });
});
