import type { MetadataRoute } from "next";
import { site } from "@/config/site";

// Required by `output: 'export'`: the route is rendered once at build time.
export const dynamic = "force-static";

// No Disallow: legal pages and interstitials rely on their robots meta (D-109).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
