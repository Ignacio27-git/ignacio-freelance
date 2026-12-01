// @vitest-environment node
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readOwner, readPhone } from "@/config/site-env";

// Always-on launch gates (LG-1). They run on every `pnpm test` with no env and
// no secrets: the strict path is exercised over fake fixtures, and the real
// production block is the build-time flag set only in Cloudflare Production.

const STRICT = { SITE_REQUIRE_REAL_DATA: "1" };
const PHONE = {
  SITE_PHONE_E164: "+34600000000",
  SITE_PHONE_DISPLAY: "600 000 000",
};
const OWNER = {
  SITE_OWNER_NAME: "Test Owner",
  SITE_OWNER_NIF: "00000000T",
  SITE_OWNER_STREET: "Calle Falsa 1",
  SITE_OWNER_POSTAL_CODE: "28001",
  SITE_OWNER_CITY: "Ciudad",
  SITE_OWNER_PROVINCE: "Provincia",
  SITE_OWNER_COUNTRY: "Espana",
  SITE_OWNER_EMAIL: "owner@example.invalid",
};
const NAMES = [...Object.keys(PHONE), ...Object.keys(OWNER)];

function messageOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    return (error as Error).message;
  }
  return "";
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("launch readiness (D-22, D-23)", () => {
  describe("LG-1.2 strict mode rejects unusable data", () => {
    it("(a) all variables missing", () => {
      expect(messageOf(() => readPhone(STRICT))).toMatch(/D-22.*SITE_PHONE_E164/);
      expect(messageOf(() => readOwner(STRICT))).toMatch(/D-23.*SITE_OWNER_NAME/);
    });

    it("(b) a partial set", () => {
      expect(
        messageOf(() => readPhone({ ...STRICT, SITE_PHONE_E164: "+34600000000" })),
      ).toContain("SITE_PHONE_DISPLAY");
      expect(
        messageOf(() => readOwner({ ...STRICT, SITE_OWNER_NAME: "Test Owner" })),
      ).toContain("SITE_OWNER_NIF");
    });

    it("(c) placeholder text", () => {
      const pending = "[Pendiente: nombre]";
      const message = messageOf(() =>
        readOwner({ ...STRICT, ...OWNER, SITE_OWNER_NAME: pending }),
      );
      expect(message).toContain("SITE_OWNER_NAME");
      expect(message).not.toContain(pending);
    });

    it.each([
      ["phone shape", () => readPhone({ ...STRICT, ...PHONE, SITE_PHONE_E164: "+3460" }), "SITE_PHONE_E164"],
      ["NIF letter", () => readOwner({ ...STRICT, ...OWNER, SITE_OWNER_NIF: "00000000A" }), "SITE_OWNER_NIF"],
      ["postal code", () => readOwner({ ...STRICT, ...OWNER, SITE_OWNER_POSTAL_CODE: "1" }), "SITE_OWNER_POSTAL_CODE"],
      ["email", () => readOwner({ ...STRICT, ...OWNER, SITE_OWNER_EMAIL: "nope" }), "SITE_OWNER_EMAIL"],
    ])("(d) malformed %s", (_label, run, variable) => {
      expect(messageOf(run)).toContain(variable);
    });
  });

  it("LG-1.3 a fake but valid fixture is not a placeholder", () => {
    expect(readPhone({ ...STRICT, ...PHONE })?.isPlaceholder).toBe(false);
    expect(readOwner({ ...STRICT, ...OWNER })?.isPlaceholder).toBe(false);
  });

  it("LG-1.4 legal pages rendered with valid data show no pending text", async () => {
    for (const [key, value] of Object.entries({ ...PHONE, ...OWNER })) {
      vi.stubEnv(key, value);
    }
    vi.resetModules();
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { LegalPage } = await import("@/components/legal/LegalPage");
    const { notice } = await import("@/content/legal/notice");
    const { privacy } = await import("@/content/legal/privacy");
    for (const doc of [notice, privacy]) {
      const html = renderToStaticMarkup(createElement(LegalPage, { doc }));
      expect(html).toContain("Test Owner");
      expect(html).not.toContain("[Pendiente:");
    }
  });

  describe("LG-1.5 the production gate is wired by contract, not by CI secrets", () => {
    it(".env.example lists the ten SITE_* names and the strict flag", () => {
      const lines = readFileSync(".env.example", "utf8")
        .split(/\r?\n/)
        .filter((line) => /^[A-Z0-9_]+=$/.test(line))
        .map((line) => line.slice(0, -1));
      expect(lines.sort()).toEqual([...NAMES, "SITE_REQUIRE_REAL_DATA"].sort());
    });

    it("docs/ARCHITECTURE.md says the flag is set only in Cloudflare Production", () => {
      const docs = readFileSync("docs/ARCHITECTURE.md", "utf8");
      expect(docs).toContain(
        "`SITE_REQUIRE_REAL_DATA` se define solo en Cloudflare Production",
      );
    });

    it("ci.yml has no secrets and no strict flag (D-47)", () => {
      const ci = readFileSync(".github/workflows/ci.yml", "utf8");
      expect(ci).not.toContain("secrets.");
      expect(ci).not.toContain("SITE_REQUIRE_REAL_DATA");
    });
  });
});
