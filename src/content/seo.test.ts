import { describe, expect, it } from "vitest";
import { hero } from "@/content/hero";
import { seo } from "@/content/seo";

describe("seo copy", () => {
  it("SM-1.2 holds the exact home title", () => {
    expect(seo.title).toBe(
      "Ignacio Jiménez · Webs y automatizaciones para negocios",
    );
  });

  it("SM-1.3 reuses the hero value as description, not a retyped copy", () => {
    expect(seo.description).toBe(hero.value);
  });

  it("SM-3.1 uses the owner name as site name and es_ES locale", () => {
    expect(seo.siteName).toBe(hero.name);
    expect(seo.locale).toBe("es_ES");
  });

  it("holds the confirmed OG alt text and Person job title", () => {
    expect(seo.ogImageAlt).toBe(
      "Tarjeta de Ignacio Jiménez: webs y automatizaciones",
    );
    expect(seo.jobTitle).toBe("Desarrollador de webs y automatizaciones");
  });

  it("SM-3.3 keeps the alt text free of phone digits", () => {
    expect(seo.ogImageAlt).not.toMatch(/\d{3}/);
  });
});
