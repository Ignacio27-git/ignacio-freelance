// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readOwner, readPhone } from "@/config/site-env";

// Fake by construction: no real value ever lives in the repository.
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
const STRICT = { SITE_REQUIRE_REAL_DATA: "1" };

describe("readPhone", () => {
  it("SE-1.1 returns null when every variable is absent or blank", () => {
    expect(readPhone({})).toBeNull();
    expect(
      readPhone({ SITE_PHONE_E164: "", SITE_PHONE_DISPLAY: "  " }),
    ).toBeNull();
  });

  it("parses a valid pair", () => {
    expect(readPhone(PHONE)).toEqual({
      e164: "+34600000000",
      display: "600 000 000",
      isPlaceholder: false,
    });
  });

  it("SE-1.2 throws on a partial set in every mode", () => {
    const partial = { SITE_PHONE_E164: PHONE.SITE_PHONE_E164 };
    expect(() => readPhone(partial)).toThrow(/SITE_PHONE_DISPLAY/);
    expect(() => readPhone({ ...partial, ...STRICT })).toThrow(
      /SITE_PHONE_DISPLAY/,
    );
  });

  it("SE-1.3 is strict only when the flag is exactly 1", () => {
    expect(() => readPhone(STRICT)).toThrow(/D-22.*SITE_PHONE_E164/s);
    for (const flag of ["", "0", "true"]) {
      expect(readPhone({ SITE_REQUIRE_REAL_DATA: flag })).toBeNull();
    }
  });

  it("SE-1.4 names variables and never echoes a supplied value", () => {
    const bad = "+34 1234";
    let message = "";
    try {
      readPhone({ ...PHONE, SITE_PHONE_E164: bad });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("SITE_PHONE_E164");
    expect(message).toContain("D-22");
    expect(message).not.toContain(bad);
  });

  it("SE-2.1 requires a Spanish E.164 number", () => {
    for (const e164 of ["+34500000000", "+3460000000", "+44600000000"]) {
      expect(() => readPhone({ ...PHONE, SITE_PHONE_E164: e164 })).toThrow(
        /SITE_PHONE_E164/,
      );
    }
  });

  it("SE-2.1 requires display digits equal to the e164 digits minus 34", () => {
    expect(() =>
      readPhone({ ...PHONE, SITE_PHONE_E164: "+34600000001" }),
    ).toThrow(/SITE_PHONE_DISPLAY/);
  });

  it("SE-2.3 trims values and rejects placeholder text", () => {
    expect(
      readPhone({
        SITE_PHONE_E164: " +34600000000 ",
        SITE_PHONE_DISPLAY: " 600 000 000 ",
      })?.e164,
    ).toBe("+34600000000");
    expect(() =>
      readPhone({ ...PHONE, SITE_PHONE_DISPLAY: "[Pendiente: telefono]" }),
    ).toThrow(/SITE_PHONE_DISPLAY/);
  });
});

describe("readOwner", () => {
  it("SE-1.1 returns null when every variable is absent or blank", () => {
    expect(readOwner({})).toBeNull();
    expect(readOwner({ SITE_OWNER_NAME: " ", SITE_OWNER_NIF: "" })).toBeNull();
  });

  it("maps a valid record to the owner shape", () => {
    expect(readOwner(OWNER)).toEqual({
      name: "Test Owner",
      nif: "00000000T",
      address: {
        street: "Calle Falsa 1",
        postalCode: "28001",
        city: "Ciudad",
        province: "Provincia",
        country: "Espana",
      },
      email: "owner@example.invalid",
      isPlaceholder: false,
    });
  });

  it("SE-1.2 throws on a partial set naming only the missing variables", () => {
    const partial: Record<string, string> = { ...OWNER };
    delete partial.SITE_OWNER_CITY;
    expect(() => readOwner(partial)).toThrow(/D-23.*SITE_OWNER_CITY/s);
    expect(() => readOwner({ ...partial, ...STRICT })).toThrow(
      /SITE_OWNER_CITY/,
    );
  });

  it("SE-1.3 strict mode turns an empty group into a throw", () => {
    expect(() => readOwner(STRICT)).toThrow(/D-23.*SITE_OWNER_NAME/s);
    expect(readOwner({ SITE_REQUIRE_REAL_DATA: "true" })).toBeNull();
  });

  it("SE-2.2 validates the NIF check letter", () => {
    expect(() => readOwner({ ...OWNER, SITE_OWNER_NIF: "00000000A" })).toThrow(
      /SITE_OWNER_NIF/,
    );
    expect(readOwner({ ...OWNER, SITE_OWNER_NIF: "X0000000T" })).not.toBeNull();
    expect(() => readOwner({ ...OWNER, SITE_OWNER_NIF: "X0000000A" })).toThrow(
      /SITE_OWNER_NIF/,
    );
  });

  it("SE-2.2 validates postal code and email shape", () => {
    expect(() =>
      readOwner({ ...OWNER, SITE_OWNER_POSTAL_CODE: "2800" }),
    ).toThrow(/SITE_OWNER_POSTAL_CODE/);
    expect(() =>
      readOwner({ ...OWNER, SITE_OWNER_EMAIL: "not-an-email" }),
    ).toThrow(/SITE_OWNER_EMAIL/);
  });

  it("SE-2.3 rejects placeholder text and never echoes values", () => {
    const bad = "[Pendiente: calle y numero]";
    let message = "";
    try {
      readOwner({ ...OWNER, SITE_OWNER_STREET: bad });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("SITE_OWNER_STREET");
    expect(message).not.toContain(bad);
  });
});
