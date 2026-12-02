import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WhatsAppDock } from "@/components/sections/WhatsAppDock";
import { contact } from "@/config/contact";
import { newTabHint } from "@/content/a11y";
import { hero } from "@/content/hero";

describe("WhatsAppDock", () => {
  it("MD-1.a renders exactly one link to /whatsapp keeping the referrer", () => {
    render(<WhatsAppDock />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName(
      `${hero.whatsappCta}${newTabHint}`,
    );
    expect(links[0]).toHaveAttribute("href", contact.routes.whatsapp);
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]!.getAttribute("rel")).toBe("noopener");
  });

  it("MD-1.b has no other text and no button", () => {
    const { container } = render(<WhatsAppDock />);
    expect(container.textContent).toBe(`${hero.whatsappCta}${newTabHint}`);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("MD-2.a the link has no tabindex attribute", () => {
    render(<WhatsAppDock />);
    expect(screen.getByRole("link")).not.toHaveAttribute("tabindex");
  });

  it("MD-3.a carries the card surface", () => {
    const { container } = render(<WhatsAppDock />);
    expect(container.querySelector('[data-surface="card"]')).not.toBeNull();
  });

  it("MD-4.a pads the bottom with the safe-area inset and a 0px fallback", () => {
    render(<WhatsAppDock />);
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper.className).toContain("env(safe-area-inset-bottom,0px)");
    expect(wrapper).toHaveClass("fixed", "desktop:hidden");
  });

  it("uses the 52px dock size", () => {
    render(<WhatsAppDock />);
    expect(screen.getByRole("link")).toHaveClass("min-h-13");
  });

  it("HO-3.b ships hidden-pending in the static HTML, with no inert", () => {
    const html = renderToStaticMarkup(<WhatsAppDock />);
    expect(html).toContain('data-dock-state="pending"');
    expect(html).not.toContain("inert");
  });

  it("HO-3.a a noscript style forces the dock visible without JS", () => {
    const html = renderToStaticMarkup(<WhatsAppDock />);
    expect(html).toContain(
      "<noscript><style>[data-dock-state]{visibility:visible;opacity:1;translate:none}</style></noscript>",
    );
  });

  it("HO-3.a the noscript style never touches display, so desktop stays hidden", () => {
    const html = renderToStaticMarkup(<WhatsAppDock />);
    const style = /<noscript><style>(.*?)<\/style><\/noscript>/.exec(html)![1]!;
    expect(style).not.toMatch(/display/);
  });

  it("does not mark the dock link for the handoff (only the card CTAs)", () => {
    const { container } = render(<WhatsAppDock />);
    expect(container.querySelector("[data-dock-handoff]")).toBeNull();
  });
});
