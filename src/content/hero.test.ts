import { describe, expect, it } from "vitest";
import { hero } from "@/content/hero";

describe("hero content", () => {
  it("HS-1.b exports the final Spanish copy", () => {
    expect(hero).toEqual({
      note: "Cuéntame tu caso sin compromiso y te propongo una solución clara.",
      name: "Ignacio Jiménez",
      value:
        "Hago webs para negocios y automatizo las tareas que te quitan tiempo.",
      whatsappCta: "Escríbeme por WhatsApp",
      phoneLabel: "Teléfono",
      callLink: "Llamar ahora",
    });
  });
});
