import { within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const hankenGrotesk = vi.hoisted(() =>
  vi.fn(() => ({ variable: "mock-font-variable", className: "mock-font" })),
);

vi.mock("next/font/google", () => ({ Hanken_Grotesk: hankenGrotesk }));

import RootLayout, { metadata, viewport } from "@/app/layout";
import { site } from "@/config/site";
import { seo } from "@/content/seo";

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

describe("RootLayout footer", () => {
  const renderLayout = () => {
    document.documentElement.innerHTML = renderToStaticMarkup(
      <RootLayout>
        <main>
          <p>content</p>
        </main>
      </RootLayout>,
    ).replace(/^<html[^>]*>/, "").replace(/<\/html>$/, "");
    return document.body;
  };

  it("RL-1.a renders the footer once, after main, outside it, as a child of body", () => {
    const body = renderLayout();
    const footers = body.querySelectorAll("footer");
    expect(footers).toHaveLength(1);
    const main = body.querySelector("main")!;
    expect(main.contains(footers[0]!)).toBe(false);
    expect(footers[0]!.parentElement).toBe(body);
    expect(
      main.compareDocumentPosition(footers[0]!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("RL-1.b/c exposes one contentinfo and one Legal nav with the two legal links", () => {
    const body = renderLayout();
    expect(
      within(body).getAllByRole("contentinfo"),
    ).toHaveLength(1);
    const nav = within(body).getByRole("navigation", { name: "Legal" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((a) => a.getAttribute("href")),
    ).toEqual(["/aviso-legal", "/politica-privacidad"]);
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

describe("RootLayout site metadata", () => {
  it("SM-1.1 resolves relative URLs against the canonical origin", () => {
    expect(String(metadata.metadataBase)).toBe(`${site.url}/`);
  });

  it("SM-1.2 sets a plain home title with no template", () => {
    expect(metadata.title).toBe(seo.title);
    expect(typeof metadata.title).toBe("string");
  });

  it("SM-1.3 sets the description from the copy module", () => {
    expect(metadata.description).toBe(seo.description);
  });

  it("SM-3.1 sets type, locale, site name and the home url on openGraph", () => {
    expect(metadata.openGraph).toEqual({
      type: "website",
      locale: seo.locale,
      siteName: seo.siteName,
      url: "/",
    });
  });

  it("SM-3.2 asks for a large summary card and sets no image by hand", () => {
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });

  it("SM-1.4 defines no keywords, robots or layout-level canonical", () => {
    expect(metadata.keywords).toBeUndefined();
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates).toBeUndefined();
  });
});
