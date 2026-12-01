import { readOwner } from "@/config/site-env";

type OwnerConfig = {
  name: string;
  nif: string;
  address: {
    street: string;
    postalCode: string;
    city: string;
    province: string;
    country: string;
  };
  email: `${string}@${string}.${string}`;
  /** True while the values are stand-ins; the launch guard fails on it (D-23). */
  isPlaceholder: boolean;
};

// Single source of the owner identity (D-96): the legal pages read it through
// `lib/legal-owner.ts`. No phone here: it comes from `contact.phone` (D-22).
const PLACEHOLDER_OWNER = {
  name: "[Pendiente: nombre y apellidos]",
  nif: "[Pendiente: NIF]",
  address: {
    street: "[Pendiente: calle y número]",
    postalCode: "[Pendiente: código postal]",
    city: "[Pendiente: localidad]",
    province: "[Pendiente: provincia]",
    country: "[Pendiente: país]",
  },
  // Must stay a valid address shape; the .invalid TLD can never resolve.
  email: "pendiente@pendiente.invalid",
  isPlaceholder: true,
} as const satisfies OwnerConfig;

// The real identity comes from the build environment (`site-env`, D-23).
export const owner: OwnerConfig =
  readOwner(process.env) ?? PLACEHOLDER_OWNER;
