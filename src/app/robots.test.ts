import { describe, expect, it } from "vitest";
import robots, { dynamic } from "@/app/robots";
import { site } from "@/config/site";

describe("robots route", () => {
  it("SM-5.3 allows everything for every agent", () => {
    expect(robots().rules).toEqual({ userAgent: "*", allow: "/" });
  });

  it("SM-5.3 points at the sitemap on the canonical origin", () => {
    expect(robots().sitemap).toBe(`${site.url}/sitemap.xml`);
  });

  it("SM-5.3 never disallows a path (D-109: interstitials use meta noindex)", () => {
    expect(JSON.stringify(robots())).not.toMatch(/disallow/i);
  });

  it("is prerendered into the static export", () => {
    expect(dynamic).toBe("force-static");
  });
});
