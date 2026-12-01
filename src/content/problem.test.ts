import { describe, expect, it } from "vitest";
import { problem } from "@/content/problem";

describe("problem content", () => {
  it("PS-1.a exports the approved Spanish copy verbatim", () => {
    expect(problem).toEqual({
      title: "¿Cuántas horas se te van en tareas que se repiten cada semana?",
      lead: "Copiar datos de un sitio a otro, rehacer el mismo presupuesto, buscar en tres hojas de Excel. O que te pregunten por tu web y no tener ninguna que enseñar.",
      tasks: [
        "Pasar a mano los pedidos de un correo a una hoja de cálculo",
        "Preparar el mismo informe cada lunes",
        "Responder una y otra vez a las mismas preguntas",
        "Llevar el control de citas, stock o entregas en papel",
        "Que te busquen en internet y no encuentren nada tuyo",
        "Una web antigua que no se ve bien en el móvil",
      ],
    });
  });
});
