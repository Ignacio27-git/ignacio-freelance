import { describe, expect, it } from "vitest";
import { privacy } from "@/content/legal/privacy";

const text = JSON.stringify(privacy);
const section = (id: string) => {
  const found = privacy.sections.find((s) => s.id === id);
  if (!found) throw new Error(`Missing section ${id}`);
  return JSON.stringify(found);
};
const tokensOf = (id: string) =>
  [...section(id).matchAll(/"owner":"(\w+)"/g)].map((m) => m[1]);

describe("privacy content", () => {
  it("LP-6 lists the sections in order, with Cookies y medición as an h2 title", () => {
    expect(privacy.sections.map((s) => s.id)).toEqual([
      "responsable",
      "datos",
      "finalidades",
      "conservacion",
      "destinatarios",
      "transferencias",
      "derechos",
      "cookies",
      "cambios",
    ]);
    expect(privacy.sections.find((s) => s.id === "cookies")?.title).toBe(
      "Cookies y medición",
    );
  });

  it("LP-4.c keeps ids and titles unique and every body non-empty", () => {
    const ids = privacy.sections.map((s) => s.id);
    const titles = privacy.sections.map((s) => s.title);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(titles).size).toBe(titles.length);
    for (const s of privacy.sections) expect(s.blocks.length).toBeGreaterThan(0);
  });

  it("identifies the controller through owner tokens only", () => {
    expect(tokensOf("responsable")).toEqual(
      expect.arrayContaining(["name", "nif", "address", "email"]),
    );
  });

  it("maps legal bases 6.1.b, 6.1.f and a conditional 6.1.c", () => {
    const bases = section("finalidades");
    expect(bases).toMatch(/6\.1\.b/);
    expect(bases).toMatch(/6\.1\.f/);
    expect(bases).toMatch(/6\.1\.c/);
    expect(bases).toMatch(/si se emite factura/);
  });

  it("names the recipients and the stance on WhatsApp", () => {
    const recipients = section("destinatarios");
    expect(recipients).toMatch(/WhatsApp Ireland Limited/);
    expect(recipients).toMatch(/Meta/);
    expect(recipients).toMatch(/Cloudflare/);
  });

  it("states the international transfer safeguards", () => {
    const transfers = section("transferencias");
    expect(transfers).toMatch(/Data Privacy Framework/);
    expect(transfers).toMatch(/cláusulas contractuales tipo/);
  });

  it("states the Cloudflare analytics retention periods", () => {
    const retention = section("conservacion");
    expect(retention).toMatch(/7 días/);
    expect(retention).toMatch(/6 meses/);
  });

  it("lists six rights, email and postal channels, and the AEPD", () => {
    const rights = section("derechos");
    for (const right of [
      "acceso",
      "rectificación",
      "supresión",
      "limitación",
      "portabilidad",
      "oposición",
    ]) {
      expect(rights.toLowerCase()).toContain(right);
    }
    expect(tokensOf("derechos")).toEqual(
      expect.arrayContaining(["email", "address"]),
    );
    expect(rights).toMatch(/aepd\.es/);
  });

  it("LP-7 words the cookies section without claiming an exemption", () => {
    const cookies = section("cookies");
    expect(cookies).toMatch(/no (usa|utiliza)[^"]*cookies/);
    expect(cookies).toMatch(/almacenamiento local/);
    expect(cookies).toMatch(/Cloudflare Web Analytics/);
    expect(cookies).toMatch(/cookies técnicas/);
    expect(cookies).not.toMatch(/AEPD.*(exent|exim|no requiere)/i);
    expect(text).not.toMatch(/exent/i);
  });

  it("claims no contact form and no data protection officer", () => {
    expect(text).not.toMatch(/formulario/i);
    expect(text).not.toMatch(/delegado de protección|DPD|DPO/);
  });

  it("LP-1 has the title, a Spanish description and the manual date", () => {
    expect(privacy.title).toBe("Política de privacidad");
    expect(privacy.metaTitle).toBe("Política de privacidad · Ignacio Jiménez");
    expect(privacy.description.length).toBeGreaterThan(20);
    expect(privacy.lastUpdated).toBe("2026-12-01");
  });
});
