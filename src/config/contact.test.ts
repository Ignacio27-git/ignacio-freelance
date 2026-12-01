import { describe, expect, it } from "vitest";
import { contact } from "@/config/contact";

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

  it("CL-1.d isPlaceholder is a boolean", () => {
    expect(typeof contact.phone.isPlaceholder).toBe("boolean");
    expect(contact.phone.isPlaceholder).toBe(true);
  });

  it("exposes the internal contact routes", () => {
    expect(contact.routes).toEqual({ whatsapp: "/whatsapp", call: "/llamar" });
  });
});
