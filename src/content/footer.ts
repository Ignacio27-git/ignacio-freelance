import type { LegalPage } from "@/config/legal";

// Footer copy (Spanish). Hrefs live in `config/legal`, never here.
type Footer = {
  readonly copyright: string;
  readonly navLabel: string;
  readonly links: readonly {
    readonly page: LegalPage;
    readonly label: string;
  }[];
};

export const footer = {
  copyright: "© Ignacio Jiménez",
  navLabel: "Legal",
  links: [
    { page: "notice", label: "Aviso legal" },
    { page: "privacy", label: "Política de privacidad" },
  ],
} as const satisfies Footer;
