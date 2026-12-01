import { describe, expect, it } from "vitest";
import { notice } from "@/content/legal/notice";
import type { Inline, LegalDocument } from "@/content/legal/types";

const OWNER_FIELDS = ["name", "nif", "address", "email", "phone"];

function inlines(doc: LegalDocument): readonly Inline[] {
  return doc.sections.flatMap((s) =>
    s.blocks.flatMap((b) =>
      b.kind === "p"
        ? b.text
        : b.kind === "list"
          ? b.items.flat()
          : b.items.flatMap((i) => i.value),
    ),
  );
}

const allText = JSON.stringify(notice);

describe("notice content", () => {
  it("LP-5 lists the seven sections in order", () => {
    expect(notice.sections.map((s) => s.id)).toEqual([
      "identificacion",
      "objeto",
      "condiciones-de-uso",
      "propiedad",
      "responsabilidad",
      "enlaces-externos",
      "legislacion",
    ]);
    expect(notice.sections.map((s) => s.title)).toEqual([
      "Datos identificativos",
      "Objeto",
      "Condiciones de uso",
      "Propiedad intelectual e industrial",
      "Responsabilidad",
      "Enlaces externos",
      "Legislación y jurisdicción",
    ]);
  });

  it("LP-4.c keeps ids and titles unique and every body non-empty", () => {
    const ids = notice.sections.map((s) => s.id);
    const titles = notice.sections.map((s) => s.title);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(titles).size).toBe(titles.length);
    for (const s of notice.sections) expect(s.blocks.length).toBeGreaterThan(0);
  });

  it("LP-5.a identifies the owner only through valid tokens, labelled NIF", () => {
    const tokens = inlines(notice)
      .filter((i): i is Extract<Inline, { owner: string }> => typeof i !== "string" && "owner" in i)
      .map((i) => i.owner);
    for (const field of OWNER_FIELDS) expect(tokens).toContain(field);
    for (const t of tokens) expect(OWNER_FIELDS).toContain(t);
    expect(allText).toContain("NIF");
    expect(allText).not.toMatch(/\bDNI\b/);
  });

  it("states no registry or self-employment data", () => {
    expect(allText).not.toMatch(/\balta\b|registro|autónomo|colegio/i);
  });

  it("LP-1 has the title, a Spanish description and the manual date", () => {
    expect(notice.title).toBe("Aviso legal");
    expect(notice.metaTitle).toBe("Aviso legal · Ignacio Jiménez");
    expect(notice.description.length).toBeGreaterThan(20);
    expect(notice.lastUpdated).toBe("2026-12-01");
  });

  it("LP-5 says WhatsApp and phone links leave the site", () => {
    const links = notice.sections.find((s) => s.id === "enlaces-externos");
    expect(JSON.stringify(links)).toMatch(/WhatsApp/);
    expect(JSON.stringify(links)).toMatch(/teléfono|llamada/);
  });
});
