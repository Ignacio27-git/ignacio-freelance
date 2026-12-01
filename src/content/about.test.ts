import { describe, expect, it } from "vitest";
import { about } from "@/content/about";

describe("about content", () => {
  it("AB-1.a exports the approved Spanish text verbatim, in order", () => {
    expect(about).toEqual({
      title: "Soy Ignacio",
      paragraphs: [
        "Llevo cuatro años en IC Grupo construyendo software para empresas: paneles de gestión, herramientas internas y webs que usan cada día personas que no son técnicas.",
        "Ahora pongo esa experiencia al servicio de negocios como el tuyo, con trato directo: me escribes por WhatsApp y hablas siempre conmigo.",
      ],
      facts: [
        "Paneles para gestionar el día a día sin pelearse con hojas de cálculo",
        "Automatizaciones que quitan tareas repetitivas",
        "Webs y recursos interactivos para formación online",
      ],
      portraitAlt: "Ignacio Jiménez",
    });
  });

  it("AB-3.a names IC Grupo exactly once, in the first paragraph", () => {
    const all = JSON.stringify(about);
    expect(all.match(/IC Grupo/g)).toHaveLength(1);
    expect(about.paragraphs[0]).toContain("IC Grupo");
    expect(about.paragraphs[1]).not.toContain("IC Grupo");
  });

  it("AB-1.c has no placeholder wording or URLs", () => {
    const fields = JSON.stringify(about);
    expect(fields).not.toMatch(/pendiente|placeholder|lorem/i);
    expect(fields).not.toMatch(/http|:\/\/|www\./i);
  });
});
