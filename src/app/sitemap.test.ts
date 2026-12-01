import { describe, expect, it } from "vitest";
import sitemap, { dynamic } from "@/app/sitemap";
import { legalRoutes } from "@/config/legal";
import { site } from "@/config/site";

describe("sitemap route", () => {
  it("SM-5.1 lists exactly the canonical home and nothing else", () => {
    expect(sitemap()).toEqual([{ url: site.url }]);
  });

  it("SM-5.1 carries no lastModified, changeFrequency or priority", () => {
    const [entry] = sitemap();
    expect(Object.keys(entry!)).toEqual(["url"]);
  });

  it("SM-5.2 omits legal pages and interstitials", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const path of [
      legalRoutes.notice,
      legalRoutes.privacy,
      "/whatsapp",
      "/llamar",
    ]) {
      expect(urls.some((url) => url.includes(path))).toBe(false);
    }
  });

  it("is prerendered into the static export", () => {
    expect(dynamic).toBe("force-static");
  });
});
