import { contact, type E164 } from "@/config/contact";

/** Strict E.164: a plus sign and 7 to 15 digits, the first one 1-9. */
export const E164_PATTERN = /^\+[1-9]\d{6,14}$/;

export function isE164(value: string): value is E164 {
  return E164_PATTERN.test(value);
}

function assertE164(value: string): asserts value is E164 {
  if (!isE164(value)) {
    throw new Error(
      `Invalid E.164 phone number: expected ${E164_PATTERN}, received "${value}"`,
    );
  }
}

/** `https://wa.me/<digits>`: no plus sign, no prefilled text (D-27). */
export function buildWhatsAppUrl(e164: string = contact.phone.e164): string {
  assertE164(e164);
  return `https://wa.me/${e164.slice(1)}`;
}

/** RFC 3966 global number link. */
export function buildTelHref(e164: string = contact.phone.e164): string {
  assertE164(e164);
  return `tel:${e164}`;
}
