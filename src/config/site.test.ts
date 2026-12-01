import { describe, expect, it } from "vitest";
import { site } from "@/config/site";

describe("site config", () => {
  it("SM-1.1 holds the canonical origin without www or a trailing path", () => {
    expect(site.url).toBe("https://ignaciojimenezramirez.com");
    expect(site.url).not.toContain("www.");
    expect(site.url.endsWith("/")).toBe(false);
  });

  it("SM-5.1 lists only the home route as indexable", () => {
    expect(site.indexedRoutes).toEqual(["/"]);
  });
});
