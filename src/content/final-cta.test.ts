import { describe, expect, it } from "vitest";
import { finalCta } from "@/content/final-cta";

describe("final CTA content", () => {
  it("FC-1.a exports the approved Spanish text verbatim", () => {
    expect(finalCta).toEqual({
      trade: "Webs y automatizaciones",
      title: "Cuéntame tu caso",
      text: "Escríbeme y te digo cómo lo resolvería. La primera consulta es sin compromiso.",
      callLink: "o llámame",
    });
  });

  it("FC-4 exposes no phone number, price or placeholder", () => {
    const fields = JSON.stringify(finalCta);
    expect(fields).not.toMatch(/(\d[\s.]?){9,}|\+34|tel:/);
    expect(fields).not.toMatch(
      /€|\beuros?\b|\bprecios?\b|\btarifas?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i,
    );
    expect(fields).not.toMatch(/pendiente|placeholder|lorem/i);
  });
});
