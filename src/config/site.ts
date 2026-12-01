// Single source of the public origin and the indexable routes (D-31, D-40).
// No www, no trailing slash: metadataBase, canonicals, sitemap, robots and
// JSON-LD all derive their absolute URLs from this value.
export const site = {
  url: "https://ignaciojimenezramirez.com",
  // Only the home is submitted for indexing; legal pages stay noindex (D-99).
  indexedRoutes: ["/"],
} as const;
