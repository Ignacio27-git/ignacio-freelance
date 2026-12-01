import { contact } from "@/config/contact";
import { owner } from "@/config/owner";

export type OwnerField = "name" | "nif" | "address" | "email" | "phone";

/** Resolves an owner token to display text; the phone is read from contact. */
export function ownerField(field: OwnerField): string {
  switch (field) {
    case "name":
      return owner.name;
    case "nif":
      return owner.nif;
    case "email":
      return owner.email;
    case "phone":
      return contact.phone.display;
    case "address": {
      const { street, postalCode, city, province, country } = owner.address;
      return `${street}, ${postalCode} ${city} (${province}), ${country}`;
    }
  }
}
