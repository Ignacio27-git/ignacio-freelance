import { describe, expect, it } from "vitest";
import { seo } from "@/content/seo";
import { pageOpenGraph } from "@/lib/open-graph";

describe("pageOpenGraph", () => {
  it("SM-3.1 rebuilds the shared fields and sets the page url", () => {
    expect(pageOpenGraph("/aviso-legal")).toEqual({
      type: "website",
      locale: seo.locale,
      siteName: seo.siteName,
      url: "/aviso-legal",
      images: expect.any(Array),
    });
  });

  it("keeps the share image by hand so the shallow merge does not drop it", () => {
    expect(pageOpenGraph("/x").images).toEqual([
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: seo.ogImageAlt,
      },
    ]);
  });
});
