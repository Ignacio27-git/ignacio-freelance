import { describe, expect, it } from "vitest";
import { services } from "@/content/services";

describe("services content", () => {
  it("SS-1.a exports the approved Spanish copy verbatim", () => {
    expect(services).toEqual({
      title: "En qué te ayudo",
      items: [
        {
          id: "web",
          title: "Webs para tu negocio",
          description:
            "Una web clara que diga qué haces y haga fácil que te escriban, pensada para leerse en el móvil.",
          examples: [
            {
              label: "Para un taller o una tienda",
              text: "horario, servicios y cómo llegar.",
            },
            {
              label: "Para un despacho o una consulta",
              text: "quién está detrás y cómo pedir cita.",
            },
            {
              label: "Para renovar",
              text: "la web que ya tienes, puesta al día.",
            },
          ],
        },
        {
          id: "automation",
          title: "Automatizaciones a medida",
          description:
            "Lo que hoy haces a mano y siempre igual, hecho solo, sin que tengas que cambiar tu forma de trabajar.",
          examples: [
            {
              label: "Pedidos",
              text: "del correo a tu hoja de cálculo sin copiar nada.",
            },
            {
              label: "Informes",
              text: "listos cada lunes sin abrir cinco archivos.",
            },
            {
              label: "Avisos",
              text: "recordatorios de citas o entregas que salen solos.",
            },
          ],
        },
      ],
    });
  });

  it("SS-1.b label and text rebuild each approved sentence exactly", () => {
    const sentences = services.items.flatMap((item) =>
      item.examples.map((e) => `${e.label}: ${e.text}`),
    );
    expect(sentences).toEqual([
      "Para un taller o una tienda: horario, servicios y cómo llegar.",
      "Para un despacho o una consulta: quién está detrás y cómo pedir cita.",
      "Para renovar: la web que ya tienes, puesta al día.",
      "Pedidos: del correo a tu hoja de cálculo sin copiar nada.",
      "Informes: listos cada lunes sin abrir cinco archivos.",
      "Avisos: recordatorios de citas o entregas que salen solos.",
    ]);
  });

  it("keeps the services in order with their ids", () => {
    expect(services.items.map((i) => i.id)).toEqual(["web", "automation"]);
  });
});
