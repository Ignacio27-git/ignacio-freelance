import { readPhone } from "@/config/site-env";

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

const PLACEHOLDER_PHONE = {
  e164: "+34600000000",
  display: "600 000 000",
  isPlaceholder: true,
} as const satisfies ContactConfig["phone"];

// Single source of the contact number (D-22): WhatsApp and tel: both read it.
// The real number comes from the build environment (`site-env`); without it
// the placeholder stands in.
export const contact = {
  phone: readPhone(process.env) ?? PLACEHOLDER_PHONE,
  routes: { whatsapp: "/whatsapp", call: "/llamar" },
} as const satisfies ContactConfig;
