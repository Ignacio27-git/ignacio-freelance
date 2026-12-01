import { afterEach, describe, expect, it, vi } from "vitest";
import { contact } from "@/config/contact";
import { readPhone } from "@/config/site-env";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("contact config", () => {
  it("CL-1.a e164 is strict E.164", () => {
    expect(contact.phone.e164).toMatch(/^\+[1-9]\d{6,14}$/);
  });

  it("CL-1.b display digits equal the e164 digits minus the 34 prefix", () => {
    const display = contact.phone.display.replace(/\D/g, "");
    const e164 = contact.phone.e164.replace(/\D/g, "").replace(/^34/, "");
    expect(display).not.toBe("");
    expect(display).toBe(e164);
  });

  it("CL-1.d isPlaceholder mirrors whether the build env carries a phone", () => {
    expect(typeof contact.phone.isPlaceholder).toBe("boolean");
    expect(contact.phone.isPlaceholder).toBe(readPhone(process.env) === null);
  });

  it("SE-3.1 falls back to the placeholder when no variable is set", async () => {
    vi.resetModules();
    const { contact: fresh } = await import("@/config/contact");
    expect(fresh.phone).toEqual({
      e164: "+34600000000",
      display: "600 000 000",
      isPlaceholder: true,
    });
  });

  it("SE-3.1 reads a valid env and clears isPlaceholder", async () => {
    vi.stubEnv("SITE_PHONE_E164", "+34611111111");
    vi.stubEnv("SITE_PHONE_DISPLAY", "611 111 111");
    vi.resetModules();
    const { contact: fresh } = await import("@/config/contact");
    expect(fresh.phone).toEqual({
      e164: "+34611111111",
      display: "611 111 111",
      isPlaceholder: false,
    });
  });

  it("exposes the internal contact routes", () => {
    expect(contact.routes).toEqual({ whatsapp: "/whatsapp", call: "/llamar" });
  });
});
