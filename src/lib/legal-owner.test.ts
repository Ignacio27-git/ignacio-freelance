import { describe, expect, it } from "vitest";
import { contact } from "@/config/contact";
import { owner } from "@/config/owner";
import { ownerField } from "@/lib/legal-owner";

describe("ownerField", () => {
  it("returns name, nif and email from the owner config", () => {
    expect(ownerField("name")).toBe(owner.name);
    expect(ownerField("nif")).toBe(owner.nif);
    expect(ownerField("email")).toBe(owner.email);
  });

  it("joins the postal address in reading order", () => {
    const { street, postalCode, city, province, country } = owner.address;
    expect(ownerField("address")).toBe(
      `${street}, ${postalCode} ${city} (${province}), ${country}`,
    );
  });

  it("OI-3 reads the phone from the contact config display form", () => {
    expect(ownerField("phone")).toBe(contact.phone.display);
  });
});
