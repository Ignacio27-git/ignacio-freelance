// Copy of the contact interstitials (Spanish). The phone number is never
// written here: `/llamar` reads it from `src/config/contact.ts`.
type ContactRedirect = {
  readonly whatsapp: {
    readonly title: string;
    readonly status: string;
    readonly fallbackLabel: string;
  };
  readonly call: {
    readonly title: string;
    readonly status: string;
    readonly fallbackLead: string;
  };
};

export const contactRedirect = {
  whatsapp: {
    title: "Abriendo WhatsApp",
    status: "Abriendo WhatsApp…",
    fallbackLabel: "Si no se abre, pulsa aquí para abrir WhatsApp",
  },
  call: {
    title: "Llamando",
    status: "Llamando…",
    fallbackLead: "Si no se abre, llama al",
  },
} as const satisfies ContactRedirect;
