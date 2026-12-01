import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const hankenGrotesk = vi.hoisted(() =>
  vi.fn(() => ({ variable: "mock-font-variable", className: "mock-font" })),
);

vi.mock("next/font/google", () => ({ Hanken_Grotesk: hankenGrotesk }));

import RootLayout, { metadata, viewport } from "@/app/layout";

// The font loader runs once at import time; snapshot its calls before any
// per-test mock reset can clear them.
const loaderCalls = [...hankenGrotesk.mock.calls] as unknown[][];

describe("RootLayout font loading", () => {
  it("DT-5.a loads Hanken Grotesk as a variable latin font with swap", () => {
    expect(loaderCalls).toHaveLength(1);
    const options = loaderCalls[0]![0] as Record<string, unknown>;
    expect(options.subsets).toEqual(["latin"]);
    expect(options.display).toBe("swap");
    expect(options.variable).toBe("--font-hanken-grotesk");
    expect(options).not.toHaveProperty("weight");
    expect(options.fallback).toEqual(["system-ui", "sans-serif"]);
  });

  it("keeps lang es and applies the font variable class to html", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>content</p>
      </RootLayout>,
    );
    expect(html).toMatch(/^<html lang="es" class="mock-font-variable"/);
    expect(html).toContain("<p>content</p>");
  });
});

describe("RootLayout viewport", () => {
  it("DT-6.a sets the desk theme colour", () => {
    expect(viewport.themeColor).toBe("#2c3a35");
  });

  it("DT-6.b declares a dark colour scheme", () => {
    expect(viewport.colorScheme).toBe("dark");
  });
});

describe("RootLayout viewport and metadata for the dock", () => {
  it("LV-1.a extends the viewport into the safe area", () => {
    expect(viewport.viewportFit).toBe("cover");
    expect(viewport.themeColor).toBe("#2c3a35");
    expect(viewport.colorScheme).toBe("dark");
  });

  it("HS-4.d stops iOS from auto-linking the visible number", () => {
    expect(metadata.formatDetection).toEqual({ telephone: false });
  });
});
