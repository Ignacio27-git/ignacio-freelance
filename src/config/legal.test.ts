import { describe, expect, it } from "vitest";
import { legalRoutes, type LegalPage } from "@/config/legal";

describe("legal routes config", () => {
  it("SF-1 holds the two D-30 legal paths", () => {
    expect(legalRoutes).toEqual({
      notice: "/aviso-legal",
      privacy: "/politica-privacidad",
    });
  });

  it("SF-1 exposes the page keys as a type, in order", () => {
    const keys: LegalPage[] = Object.keys(legalRoutes) as LegalPage[];
    expect(keys).toEqual(["notice", "privacy"]);
    for (const key of keys) expect(legalRoutes[key]).toMatch(/^\/[a-z-]+$/);
  });
});
