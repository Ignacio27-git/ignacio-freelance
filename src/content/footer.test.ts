import { describe, expect, it } from "vitest";
import { footer } from "@/content/footer";
import { legalRoutes } from "@/config/legal";

describe("footer content", () => {
  it("SF-2.b exports the copyright without year or fiscal data", () => {
    expect(footer.copyright).toBe("© Ignacio Jiménez");
    expect(footer.copyright).not.toMatch(/\d/);
    expect(JSON.stringify(footer)).not.toMatch(/NIF|CIF|DNI|dirección/i);
  });

  it("SF-1/SF-2.c names the nav Legal and lists the two links in order", () => {
    expect(footer.navLabel).toBe("Legal");
    expect(footer.links).toEqual([
      { page: "notice", label: "Aviso legal" },
      { page: "privacy", label: "Política de privacidad" },
    ]);
  });

  it("SF-1 only references pages that exist in the legal routes", () => {
    for (const link of footer.links) {
      expect(Object.keys(legalRoutes)).toContain(link.page);
    }
    expect(footer.links).toHaveLength(Object.keys(legalRoutes).length);
  });
});
