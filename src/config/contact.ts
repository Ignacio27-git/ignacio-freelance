export type E164 = `+${string}`;

type ContactConfig = {
  phone: {
    e164: E164;
    display: string;
    /** True while the number is a stand-in; step 3.3 must fail on it. */
    isPlaceholder: boolean;
  };
  routes: { whatsapp: string; call: string };
};

// Single source of the contact number (D-22): WhatsApp and tel: both read it.
export const contact = {
  phone: {
    e164: "+34600000000",
    display: "600 000 000",
    isPlaceholder: true,
  },
  routes: { whatsapp: "/whatsapp", call: "/llamar" },
} as const satisfies ContactConfig;
