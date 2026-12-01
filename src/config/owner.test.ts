import { afterEach, describe, expect, it, vi } from "vitest";
import { owner } from "@/config/owner";
import { readOwner } from "@/config/site-env";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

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

  it("OI-1.b and OI-4.a isPlaceholder mirrors whether the build env carries the owner", () => {
    expect(owner.isPlaceholder).toBe(readOwner(process.env) === null);
  });

  it("SE-3.1 reads a valid env and clears isPlaceholder", async () => {
    const env = {
      SITE_OWNER_NAME: "Test Owner",
      SITE_OWNER_NIF: "00000000T",
      SITE_OWNER_STREET: "Calle Falsa 1",
      SITE_OWNER_POSTAL_CODE: "28001",
      SITE_OWNER_CITY: "Ciudad",
      SITE_OWNER_PROVINCE: "Provincia",
      SITE_OWNER_COUNTRY: "Espana",
      SITE_OWNER_EMAIL: "owner@example.invalid",
    };
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    vi.resetModules();
    const { owner: fresh } = await import("@/config/owner");
    expect(fresh.isPlaceholder).toBe(false);
    expect(fresh.name).toBe("Test Owner");
    expect(fresh.address.postalCode).toBe("28001");
    expect(fresh.email).toBe("owner@example.invalid");
  });

  it("D-100 placeholder dataset shows explicit pending text", () => {
    if (!owner.isPlaceholder) return;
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
