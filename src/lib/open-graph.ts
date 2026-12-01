import type { OpenGraph } from "next/dist/lib/metadata/types/opengraph-types";
import { seo } from "@/content/seo";

// A page that sets `openGraph` replaces the layout's object (metadata merges
// shallowly), so it must rebuild the shared fields and the share image itself
// (the file-based image is dropped by that merge). The URL is the stable
// export path, without the cache-busting query Next adds on the home.
export function pageOpenGraph(path: string): OpenGraph {
  return {
    type: "website",
    locale: seo.locale,
    siteName: seo.siteName,
    url: path,
    images: [
      { url: "/opengraph-image.png", width: 1200, height: 630, alt: seo.ogImageAlt },
    ],
  };
}
