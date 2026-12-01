import type { MetadataRoute } from "next";
import { site } from "@/config/site";

// Required by `output: 'export'`: the route is rendered once at build time.
export const dynamic = "force-static";

// Only the home is listed: no lastModified, changeFrequency or priority.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }];
}
