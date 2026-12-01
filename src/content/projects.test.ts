import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";

// Alts describe the screenshot, so the word "precio" is allowed; amounts are not.
const AMOUNT = /€|\beuros?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i;

describe("projects content", () => {
  it("PJ-1.a exports the approved Spanish text verbatim, in order", () => {
    expect({
      title: projects.title,
      intro: projects.intro,
      items: projects.items.map(({ name, problem, solution }) => ({
        name,
        problem,
        solution,
      })),
    }).toEqual({
      title: "Problemas que ya he resuelto",
      intro: "Proyectos propios, hechos para resolver problemas reales.",
      items: [
        {
          name: "buscahogar",
          problem:
            "Revisar a mano cientos de anuncios repetidos en varios portales.",
          solution:
            "Un sistema que recoge los anuncios solo, quita los duplicados y deja una lista limpia.",
        },
        {
          name: "ignacioymaria",
          problem:
            "Tener los datos en un Excel y querer usarlos en una aplicación.",
          solution:
            "Una aplicación que importa los datos directamente desde Excel.",
        },
      ],
    });
  });

  it("has two unique ids in order", () => {
    expect(projects.items.map((i) => i.id)).toEqual([
      "buscahogar",
      "ignacioymaria",
    ]);
  });

  it("PJ-4 alts follow the accessibility rules", () => {
    const alts = projects.items.map((i) => i.alt);
    expect(alts).toEqual([
      "buscahogar: viviendas en alquiler de Granada reunidas en una sola lista, con su precio y su ubicación en el mapa.",
      "ignacioymaria: tabla de películas con la nota de cada uno, la media y la fecha, con datos de ejemplo.",
    ]);
    expect(new Set(alts).size).toBe(2);
    projects.items.forEach((item) => {
      expect(item.alt.length).toBeGreaterThanOrEqual(20);
      expect(item.alt.toLowerCase()).toContain(item.name.toLowerCase());
      expect(item.alt).not.toMatch(/^(imagen|captura) de/i);
      expect(item.alt).not.toMatch(AMOUNT);
    });
  });

  it("PJ-1.c has no placeholder wording or URLs", () => {
    const fields = JSON.stringify(projects);
    expect(fields).not.toMatch(/pendiente|placeholder|lorem|captura/i);
    expect(fields).not.toMatch(/http|:\/\/|www\./i);
  });
});
