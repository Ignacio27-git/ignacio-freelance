import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page, { metadata } from "@/app/whatsapp/page";
import { contact } from "@/config/contact";
import { contactRedirect } from "@/content/contact-redirect";
import { buildWhatsAppUrl } from "@/lib/contact-links";

vi.mock("@/components/contact/ContactRedirect", () => ({
  ContactRedirect: ({ target }: { target: string }) => (
    <i data-testid="redirect" data-target={target} />
  ),
}));

describe("whatsapp route", () => {
  it("CR-1 lives in the folder named by contact.routes", () => {
    const folder = contact.routes.whatsapp.replace(/^\//, "");
    expect(existsSync(join(process.cwd(), "src/app", folder, "page.tsx"))).toBe(
      true,
    );
  });

  it("SM-2.2 emits no canonical link", () => {
    expect(metadata.alternates).toBeUndefined();
  });

  it("CR-8 exports noindex, follow metadata with a Spanish title", () => {
    expect(metadata.title).toBe(contactRedirect.whatsapp.title);
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("CR-6.a shows exactly one status", () => {
    render(<Page />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Abriendo WhatsApp…");
  });

  it("CR-2.a/CR-4.a/CR-4.c uses the builder URL for fallback and redirect", () => {
    render(<Page />);
    const target = buildWhatsAppUrl();
    expect(
      screen.getByRole("link", { name: contactRedirect.whatsapp.fallbackLabel }),
    ).toHaveAttribute("href", target);
    expect(screen.getByTestId("redirect")).toHaveAttribute("data-target", target);
  });

  it("CR-2.c has no text parameter or query string", () => {
    const { container } = render(<Page />);
    expect(container.innerHTML).not.toMatch(/text=|\?/);
  });

  it("CR-7.b does not show the number as text", () => {
    const { container } = render(<Page />);
    expect(container.textContent).not.toContain(contact.phone.display);
    expect(container.textContent).not.toContain(contact.phone.e164);
  });
});
