import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WhatsAppDock } from "@/components/sections/WhatsAppDock";
import { contact } from "@/config/contact";
import { newTabHint } from "@/content/a11y";
import { hero } from "@/content/hero";

describe("WhatsAppDock", () => {
  it("FCB-5.a renders the call link first and the WhatsApp link second", () => {
    render(<WhatsAppDock />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", contact.routes.call);
    expect(links[1]).toHaveAttribute("href", contact.routes.whatsapp);
  });

  it("FCB-3.a the call link is a same-tab link named after hero.callLink", () => {
    render(<WhatsAppDock />);
    const call = screen.getByRole("link", { name: hero.callLink });
    expect(call).toHaveAttribute("href", contact.routes.call);
    expect(call).not.toHaveAttribute("target");
    expect(call).not.toHaveAttribute("rel");
    expect(call).toHaveClass("bg-card", "text-ink");
  });

  it("FCB-2.a the WhatsApp link opens a new tab and keeps the referrer", () => {
    render(<WhatsAppDock />);
    const whatsapp = screen.getByRole("link", {
      name: `${hero.whatsappCta}${newTabHint}`,
    });
    expect(whatsapp).toHaveAttribute("href", contact.routes.whatsapp);
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(whatsapp.getAttribute("rel")).toBe("noopener");
    expect(whatsapp).toHaveClass("bg-whatsapp", "text-on-accent");
  });

  it("FCB-2.c / FCB-3.b both glyphs are decorative and there is no visible text", () => {
    const { container } = render(<WhatsAppDock />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(2);
    for (const svg of svgs) expect(svg).toHaveAttribute("aria-hidden", "true");
    const visible = [...container.querySelectorAll("a")].flatMap((a) =>
      [...a.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE),
    );
    expect(visible).toHaveLength(0);
    expect(container.textContent).toBe(
      `${hero.callLink}${hero.whatsappCta}${newTabHint}`,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("FCB-8.a never links to wa.me or tel: from the dock", () => {
    const { container } = render(<WhatsAppDock />);
    const hrefs = [...container.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toEqual([contact.routes.call, contact.routes.whatsapp]);
    expect(hrefs.join(" ")).not.toMatch(/wa\.me|tel:/);
  });

  it("MD-2.a the links have no tabindex attribute", () => {
    render(<WhatsAppDock />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("tabindex");
    }
  });

  it("is no longer a card bar: no card surface and no dock shadow", () => {
    const { container } = render(<WhatsAppDock />);
    expect(container.querySelector('[data-surface="card"]')).toBeNull();
    expect(container.innerHTML).not.toContain("shadow-dock");
  });

  it("MD-4.a keeps the safe-area offsets on the fixed, desktop-hidden wrapper", () => {
    render(<WhatsAppDock />);
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper.className).toContain("env(safe-area-inset-bottom,0px)");
    expect(wrapper.className).toContain("env(safe-area-inset-right,0px)");
    expect(wrapper).toHaveClass("fixed", "desktop:hidden");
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

  it("does not mark the dock links for the handoff (only the card CTAs)", () => {
    const { container } = render(<WhatsAppDock />);
    expect(container.querySelector("[data-dock-handoff]")).toBeNull();
  });
});
