import type { OwnerField } from "@/lib/legal-owner";

export type { OwnerField };

/** Inline content: plain text, an owner-data token, or an external link. */
export type Inline =
  | string
  | { readonly owner: OwnerField }
  | {
      readonly link: {
        readonly href: `https://${string}`;
        readonly label: string;
      };
    };

export type Block =
  | { readonly kind: "p"; readonly text: readonly Inline[] }
  | {
      readonly kind: "list";
      readonly items: readonly (readonly Inline[])[];
    }
  | {
      readonly kind: "facts";
      readonly items: readonly {
        readonly term: string;
        readonly value: readonly Inline[];
      }[];
    };

export type LegalSection = {
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly Block[];
};

export type LegalDocument = {
  readonly title: string;
  /** Full document title: pages set it whole (the layout has no template). */
  readonly metaTitle: string;
  readonly description: string;
  /** Manual ISO date: changes only after a reviewed text change. */
  readonly lastUpdated: `${number}-${number}-${number}`;
  readonly intro?: readonly Inline[];
  readonly sections: readonly LegalSection[];
};
