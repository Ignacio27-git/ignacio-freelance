// "Cómo trabajo" section copy (Spanish). Components render these strings, never inline.
// Exported as `howIWork` so it never shadows the Node `process` global.
type HowIWork = {
  readonly title: string;
  readonly steps: readonly {
    readonly title: string;
    readonly description: string;
  }[];
};

export const howIWork = {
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
} as const satisfies HowIWork;
