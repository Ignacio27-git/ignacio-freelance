// Services section copy (Spanish). Components render these strings, never inline.
export type LabelledExample = {
  readonly label: string;
  readonly text: string;
};

export type ServiceId = "web" | "automation";

type Services = {
  readonly title: string;
  readonly items: readonly {
    readonly id: ServiceId;
    readonly title: string;
    readonly description: string;
    readonly examples: readonly LabelledExample[];
  }[];
};

export const services = {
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
} as const satisfies Services;
