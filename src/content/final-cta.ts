// Closing call to action copy (Spanish). The name and the WhatsApp label are
// reused from `hero`; components render these strings, never inline.
type FinalCta = {
  readonly trade: string;
  readonly title: string;
  readonly text: string;
  readonly callLink: string;
};

export const finalCta = {
  trade: "Webs y automatizaciones",
  title: "Cuéntame tu caso",
  text: "Escríbeme y te digo cómo lo resolvería. La primera consulta es sin compromiso.",
  callLink: "o llámame",
} as const satisfies FinalCta;
