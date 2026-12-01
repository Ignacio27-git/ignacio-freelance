import { describe, expect, it } from "vitest";
import { contact } from "@/config/contact";
import {
  buildTelHref,
  buildWhatsAppUrl,
  E164_PATTERN,
  isE164,
} from "@/lib/contact-links";

const INVALID = [
  "",
  "abc",
  "+0123456789",
  "+123",
  "+1234567890123456",
  "34600000000",
  "+34 600 00 00 00",
  "+34-600-000-000",
];

describe("E164 validation", () => {
  it("E164_PATTERN accepts 7 to 15 digits starting 1-9", () => {
    expect(E164_PATTERN.test("+1234567")).toBe(true);
    expect(E164_PATTERN.test("+123456789012345")).toBe(true);
    expect(isE164("+34600000000")).toBe(true);
    expect(isE164("600000000")).toBe(false);
  });
});

describe("buildWhatsAppUrl", () => {
  it("CL-2.a builds the wa.me URL without plus or query", () => {
    expect(buildWhatsAppUrl("+34600000000")).toBe("https://wa.me/34600000000");
  });

  it("CL-2.b always matches the wa.me pattern", () => {
    for (const value of ["+34600000000", "+1234567", "+123456789012345"]) {
      expect(buildWhatsAppUrl(value)).toMatch(/^https:\/\/wa\.me\/[1-9]\d{6,14}$/);
    }
  });

  it("CL-2.c defaults to the configured number", () => {
    expect(buildWhatsAppUrl()).toBe(buildWhatsAppUrl(contact.phone.e164));
  });

  it("CL-4.a throws for every invalid input", () => {
    for (const value of INVALID) {
      expect(() => buildWhatsAppUrl(value), value).toThrow(/E\.164/);
    }
  });
});

describe("buildTelHref", () => {
  it("CL-3.a builds the tel: href unchanged", () => {
    expect(buildTelHref("+34600000000")).toBe("tel:+34600000000");
  });

  it("CL-3.b always matches the tel pattern", () => {
    for (const value of ["+34600000000", "+1234567", "+123456789012345"]) {
      expect(buildTelHref(value)).toMatch(/^tel:\+[1-9]\d{6,14}$/);
    }
  });

  it("CL-3.c defaults to the configured number", () => {
    expect(buildTelHref()).toBe(buildTelHref(contact.phone.e164));
  });

  it("CL-4.a throws for every invalid input", () => {
    for (const value of INVALID) {
      expect(() => buildTelHref(value), value).toThrow(/E\.164/);
    }
  });
});
