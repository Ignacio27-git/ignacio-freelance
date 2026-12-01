import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { hero } from "@/content/hero";
import { seo } from "@/content/seo";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/json-ld";

describe("buildPersonJsonLd", () => {
  const person = buildPersonJsonLd();

  it("SM-6.1 is a schema.org Person with name, url, jobTitle and description", () => {
    expect(person).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: hero.name,
      url: site.url,
      jobTitle: "Desarrollador de webs y automatizaciones",
      description: hero.value,
    });
    expect(person.jobTitle).toBe(seo.jobTitle);
  });

  it("SM-6.1 uses the portrait as an absolute https image on the site", () => {
    expect(person.image).toBe(`${site.url}/about/ignacio.webp`);
    expect(person.image.startsWith("https://")).toBe(true);
  });

  it("SM-6.3 carries no phone, email or postal address", () => {
    const text = JSON.stringify(person);
    expect(text).not.toMatch(/telephone|email|address|tel:|mailto:/i);
    expect(Object.keys(person).sort()).toEqual([
      "@context",
      "@type",
      "description",
      "image",
      "jobTitle",
      "name",
      "url",
    ]);
  });
});

describe("serializeJsonLd", () => {
  it("SM-6.2 escapes every < so the payload cannot close the script tag", () => {
    const out = serializeJsonLd({ name: "</script><b>x" });
    expect(out).not.toContain("<");
    expect(out).toContain("\\u003c/script>");
  });

  it("SM-6.2 round-trips the original value through JSON.parse", () => {
    const value = { name: "</script><script>alert(1)</script>", n: 2 };
    expect(JSON.parse(serializeJsonLd(value))).toEqual(value);
  });

  it("leaves a payload without < byte-identical to JSON.stringify", () => {
    const value = { a: "b", c: [1, 2] };
    expect(serializeJsonLd(value)).toBe(JSON.stringify(value));
  });
});
