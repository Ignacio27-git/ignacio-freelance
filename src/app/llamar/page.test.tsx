import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page, { metadata } from "@/app/llamar/page";
import { contact } from "@/config/contact";
import { contactRedirect } from "@/content/contact-redirect";
import { buildTelHref } from "@/lib/contact-links";

vi.mock("@/components/contact/ContactRedirect", () => ({
  ContactRedirect: ({ target }: { target: string }) => (
    <i data-testid="redirect" data-target={target} />
  ),
}));

describe("llamar route", () => {
  it("CR-1 lives in the folder named by contact.routes", () => {
    const folder = contact.routes.call.replace(/^\//, "");
    expect(existsSync(join(process.cwd(), "src/app", folder, "page.tsx"))).toBe(
      true,
    );
  });

  it("SM-2.2 emits no canonical link", () => {
    expect(metadata.alternates).toBeUndefined();
  });

  it("CR-8 exports noindex, follow metadata with a Spanish title", () => {
    expect(metadata.title).toBe(contactRedirect.call.title);
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("CR-6.b shows exactly one status", () => {
    render(<Page />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Llamando…");
  });

  it("CR-7.a shows the display number linked to the tel: builder", () => {
    render(<Page />);
    const link = screen.getByRole("link", {
      name: `${contactRedirect.call.fallbackLead} ${contact.phone.display}`,
    });
    expect(link).toHaveAttribute("href", buildTelHref());
  });

  it("CR-2.b/CR-4.c hands the builder href to the redirect", () => {
    render(<Page />);
    expect(screen.getByTestId("redirect")).toHaveAttribute(
      "data-target",
      buildTelHref(),
    );
  });
});
