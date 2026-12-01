import { describe, expect, it } from "vitest";
import { howIWork } from "@/content/process";

describe("process content", () => {
  it("PR-1.a exports the approved Spanish copy verbatim, in order", () => {
    expect(howIWork).toEqual({
      title: "Cómo trabajo",
      steps: [
        {
          title: "Hablamos sin compromiso",
          description:
            "Me cuentas qué te quita tiempo o qué necesitas. La primera consulta no te compromete a nada.",
        },
        {
          title: "Te propongo algo a tu medida",
          description:
            "Te explico qué haría y cuánto tardaría, en palabras claras y sin sorpresas.",
        },
        {
          title: "Lo hago y te lo entrego",
          description: "Te lo dejo funcionando y te explico cómo usarlo.",
        },
      ],
    });
  });

  it("has exactly three steps", () => {
    expect(howIWork.steps).toHaveLength(3);
  });
});
