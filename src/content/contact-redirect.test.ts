import { describe, expect, it } from "vitest";
import { contactRedirect } from "@/content/contact-redirect";

describe("contact redirect content", () => {
  it("CR-6 exports the approved Spanish copy verbatim", () => {
    expect(contactRedirect).toEqual({
      whatsapp: {
        title: "Abriendo WhatsApp",
        status: "Abriendo WhatsApp…",
        fallbackLabel: "Si no se abre, pulsa aquí para abrir WhatsApp",
      },
      call: {
        title: "Llamando",
        status: "Llamando…",
        fallbackLead: "Si no se abre, llama al",
      },
    });
  });

  it("CR-7 holds no phone number, price or placeholder", () => {
    const fields = JSON.stringify(contactRedirect);
    expect(fields).not.toMatch(/\d|\+34|tel:|wa\.me/);
    expect(fields).not.toMatch(/€|\bprecios?\b|pendiente|placeholder|lorem/i);
  });

  it("CR-6 keeps the status texts distinct per route", () => {
    expect(contactRedirect.whatsapp.status).not.toBe(contactRedirect.call.status);
  });
});
