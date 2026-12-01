import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ContactInterstitial } from "@/components/contact/ContactInterstitial";

vi.mock("@/components/contact/ContactRedirect", () => ({
  ContactRedirect: ({ target }: { target: string }) => (
    <i data-testid="redirect" data-target={target} />
  ),
}));

const TARGET = "https://wa.me/34600000000";

function ui(status = "Abriendo WhatsApp…", target = TARGET) {
  return (
    <ContactInterstitial status={status} target={target}>
      <a href={target}>Abrir</a>
    </ContactInterstitial>
  );
}

describe("ContactInterstitial", () => {
  it("CR-6 renders exactly one status with the given text inside main", () => {
    render(ui());
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Abriendo WhatsApp…");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("main")).toContainElement(status);
  });

  it("shows another status text for another route", () => {
    render(ui("Llamando…", "tel:+34600000000"));
    expect(screen.getByRole("status")).toHaveTextContent("Llamando…");
  });

  it("CR-4/CR-3 renders the fallback and hands the same target to the redirect", () => {
    render(ui());
    expect(screen.getByRole("link", { name: "Abrir" })).toHaveAttribute(
      "href",
      TARGET,
    );
    expect(screen.getByTestId("redirect")).toHaveAttribute("data-target", TARGET);
  });

  it("adds no footer of its own (CR-10)", () => {
    render(ui());
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });

  it("CR-5 ships a noscript meta refresh to the target in static HTML", () => {
    const html = renderToStaticMarkup(ui());
    expect(html).toContain(
      `<noscript><meta http-equiv="refresh" content="0; url=${TARGET}"/></noscript>`,
    );
  });

  it("CR-5 uses each page's own target in the refresh", () => {
    const html = renderToStaticMarkup(ui("Llamando…", "tel:+34600000000"));
    expect(html).toContain('content="0; url=tel:+34600000000"');
    expect(html).not.toContain(TARGET);
  });

  it("CR-6.c renders the status in static HTML", () => {
    expect(renderToStaticMarkup(ui())).toMatch(
      /<p [^>]*role="status"[^>]*>Abriendo WhatsApp…<\/p>/,
    );
  });
});
