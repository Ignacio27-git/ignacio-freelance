import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FinalCta } from "@/components/sections/FinalCta";
import { finalCta } from "@/content/final-cta";
import { newTabHint } from "@/content/a11y";
import { hero } from "@/content/hero";

const follows = Node.DOCUMENT_POSITION_FOLLOWING;

describe("FinalCta", () => {
  it("FC-2.a is a region named by its single h2, with no h1 or h3", () => {
    render(<FinalCta />);
    const region = screen.getByRole("region", { name: finalCta.title });
    expect(region).toHaveAttribute("aria-labelledby", "final-cta-title");
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      finalCta.title,
    );
  });

  it("FC-2.b has exactly one card holding everything, with a decorative monogram", () => {
    const { container } = render(<FinalCta />);
    const cards = container.querySelectorAll('[data-surface="card"]');
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.querySelector("h2")).not.toBeNull();
    expect(card.querySelectorAll("a")).toHaveLength(2);
    const monogram = card.querySelector('[aria-hidden="true"]');
    expect(monogram).toHaveTextContent("IJ");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("FC-2.d/e orders head row, separator, h2, text, button, link; trade is plain text once", () => {
    const { container } = render(<FinalCta />);
    const name = screen.getByText(hero.name);
    const trade = screen.getByText(finalCta.trade);
    const hr = container.querySelector("hr")!;
    const h2 = screen.getByRole("heading", { level: 2 });
    const text = screen.getByText(finalCta.text);
    const button = screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` });
    const call = screen.getByRole("link", { name: finalCta.callLink });
    expect(screen.getAllByText(finalCta.trade)).toHaveLength(1);
    expect(trade.closest("a, h1, h2, h3")).toBeNull();
    expect(screen.getAllByText(finalCta.text)).toHaveLength(1);
    const chain = [name, trade, hr, h2, text, button, call];
    chain.slice(0, -1).forEach((node, i) => {
      expect(node.compareDocumentPosition(chain[i + 1]!) & follows).toBeTruthy();
    });
  });

  it("FC-3.a opens WhatsApp in a new tab keeping the referrer, and the call link in the same tab", () => {
    const { container } = render(<FinalCta />);
    expect(container.querySelectorAll("a[href]")).toHaveLength(2);
    const whatsapp = screen.getByRole("link", {
      name: `Escríbeme por WhatsApp${newTabHint}`,
    });
    expect(whatsapp).toHaveAttribute("href", "/whatsapp");
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(whatsapp.getAttribute("rel")).toContain("noopener");
    expect(whatsapp.getAttribute("rel")).not.toContain("noreferrer");
    const call = screen.getByRole("link", { name: "o llámame" });
    expect(call).toHaveAttribute("href", "/llamar");
    expect(call).not.toHaveAttribute("target");
    expect(call.textContent).toBe("o llámame");
    expect(screen.getAllByRole("link", { name: "o llámame" })).toHaveLength(1);
  });

  it("HO-2 marks only the final card for the dock handoff", () => {
    const { container } = render(<FinalCta />);
    const marked = container.querySelectorAll("[data-dock-handoff]");
    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveAttribute("data-surface", "card");
    expect(marked[0]).toContainElement(
      screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` }),
    );
  });

  it("FC-3.b/c / FC-4 has no form, phone, price, raw contact link or handler", () => {
    const { container } = render(<FinalCta />);
    expect(
      container.querySelectorAll("button, form, input, iframe"),
    ).toHaveLength(0);
    const html = container.innerHTML;
    expect(html).not.toMatch(/wa\.me|tel:|onclick|\+34/i);
    // Icon paths hold digits, so the phone-number check reads the text only.
    expect(container.textContent ?? "").not.toMatch(/(\d[\s.]?){9,}/);
    expect(container.textContent ?? "").not.toMatch(
      /€|\beuros?\b|\bprecios?\b|\btarifas?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i,
    );
  });

  it("FC-1.b hard-codes no approved copy", () => {
    const source = readFileSync("src/components/sections/FinalCta.tsx", "utf8");
    for (const value of [
      finalCta.trade,
      finalCta.title,
      finalCta.text,
      finalCta.callLink,
      hero.name,
      hero.whatsappCta,
    ]) {
      expect(source, value).not.toContain(value);
    }
    expect(source).not.toMatch(/use client|onClick/);
  });
});

describe("FinalCta motion classes (PM-3)", () => {
  it("PM-3.a turns the card, and only the card", () => {
    const { container } = render(<FinalCta />);
    const turned = container.querySelectorAll(".turn-card");
    expect(turned).toHaveLength(1);
    expect(turned[0]).toBe(container.querySelector('[data-surface="card"]'));
  });

  it("OQ-1 clips horizontal overflow on the section while the card turns", () => {
    const { container } = render(<FinalCta />);
    expect(container.querySelector("section")).toHaveClass("overflow-x-clip");
  });
});
