import { describe, expect, it } from "vitest";
import { owner } from "@/config/owner";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

describe("owner config", () => {
  it("OI-4.c holds non-empty strings for every identity field", () => {
    for (const value of [
      owner.name,
      owner.nif,
      owner.address.street,
      owner.address.postalCode,
      owner.address.city,
      owner.address.province,
      owner.address.country,
    ]) {
      expect(typeof value).toBe("string");
      expect(value.trim()).not.toBe("");
    }
    expect(owner.email).toMatch(EMAIL);
    expect(typeof owner.isPlaceholder).toBe("boolean");
  });

  it("OI-1.a has no phone field (the number comes from contact config)", () => {
    expect(Object.keys(owner)).not.toContain("phone");
    expect(JSON.stringify(owner)).not.toMatch(/phone|tel/i);
  });

  it("OI-1.b and OI-4.a pins isPlaceholder to true while D-23 is open", () => {
    expect(owner.isPlaceholder).toBe(true);
  });

  it("shows placeholder identity values as explicit pending text", () => {
    for (const value of [
      owner.name,
      owner.nif,
      owner.address.street,
      owner.address.postalCode,
      owner.address.city,
      owner.address.province,
      owner.address.country,
    ]) {
      expect(value).toMatch(/^\[Pendiente: /);
    }
  });
});
