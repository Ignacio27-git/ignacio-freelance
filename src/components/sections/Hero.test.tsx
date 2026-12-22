import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/sections/Hero";
import { contact } from "@/config/contact";
import { newTabHint } from "@/content/a11y";
import { hero } from "@/content/hero";

const CARD = '[data-surface="card"]';

function card(container: HTMLElement): HTMLElement {
  const el = container.querySelector<HTMLElement>(CARD);
  if (!el) throw new Error("card not found");
  return el;
}

describe("Hero", () => {
  it("HS-1.a renders each copy string exactly once", () => {
    const { container } = render(<Hero />);
    const text = container.textContent ?? "";
    for (const value of Object.values(hero)) {
      expect(text.split(value).length - 1, value).toBe(1);
    }
  });

  it("HS-1.b does not hard-code the copy in the component", () => {
    const source = readFileSync("src/components/sections/Hero.tsx", "utf8");
    for (const value of Object.values(hero)) {
      expect(source, value).not.toContain(value);
    }
  });

  it("HS-2.a renders a single h1 with the name", () => {
    render(<Hero />);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveAccessibleName("Ignacio Jiménez");
  });

  it("HS-2.b the card carries data-surface and a decorative monogram", () => {
    const { container } = render(<Hero />);
    const el = card(container);
    expect(el).toHaveAttribute("data-surface", "card");
    expect(within(el).getByText("IJ")).toHaveAttribute("aria-hidden", "true");
  });

  it("HS-2.c has no share button, privacy line or pass-it-on row", () => {
    const { container } = render(<Hero />);
    expect(container.textContent).not.toMatch(/Compartir|privacidad|Pásala/i);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("HS-2.d the note is outside the card and precedes it", () => {
    const { container } = render(<Hero />);
    const note = screen.getByText(hero.note);
    const el = card(container);
    expect(el).not.toContainElement(note);
    expect(
      note.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("HS-3.a the WhatsApp CTA points to /whatsapp in a new tab keeping the referrer", () => {
    const { container } = render(<Hero />);
    const cta = within(card(container)).getByRole("link", {
      name: `${hero.whatsappCta}${newTabHint}`,
    });
    expect(cta).toHaveAttribute("href", contact.routes.whatsapp);
    expect(cta).toHaveAttribute("target", "_blank");
    expect(cta.getAttribute("rel")).toBe("noopener");
    expect(cta.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("HO-2 marks only the business card for the dock handoff", () => {
    const { container } = render(<Hero />);
    const marked = container.querySelectorAll("[data-dock-handoff]");
    expect(marked).toHaveLength(1);
    expect(marked[0]).toBe(card(container));
    expect(marked[0]).toHaveAttribute("data-surface", "card");
  });

  it("HS-4.a shows the number as plain text, not inside a link", () => {
    render(<Hero />);
    const number = screen.getByText(contact.phone.display);
    expect(number.closest("a")).toBeNull();
  });

  it("HS-4.b the call link goes to /llamar in the same tab", () => {
    render(<Hero />);
    const call = screen.getByRole("link", { name: hero.callLink });
    expect(call).toHaveAttribute("href", contact.routes.call);
    expect(call).not.toHaveAttribute("target");
  });

  it("HS-4.c never links to a raw wa.me or tel: URL", () => {
    const { container } = render(<Hero />);
    for (const a of container.querySelectorAll("a")) {
      expect(a.getAttribute("href")).not.toMatch(/wa\.me|^tel:/);
    }
  });

  it("HS-6.a tabs to the WhatsApp CTA first and then to the call link", async () => {
    const user = userEvent.setup();
    render(<Hero />);
    await user.tab();
    expect(screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: hero.callLink })).toHaveFocus();
  });

  it("HS-6.b keeps both hit areas at 44px or more", () => {
    render(<Hero />);
    expect(
      screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` }),
    ).toHaveClass("min-h-15");
    expect(screen.getByRole("link", { name: hero.callLink })).toHaveClass(
      "min-h-11",
    );
  });

  describe("HS-8 wrap-safe contact row", () => {
    function callLink(): HTMLElement {
      return screen.getByRole("link", { name: hero.callLink });
    }
    function row(): HTMLElement {
      const el = callLink().parentElement;
      if (!el) throw new Error("row not found");
      return el;
    }

    it("HS-8.a the row wraps, has a fixed 16px top margin and no min-height", () => {
      render(<Hero />);
      expect(row()).toHaveClass(
        "mt-4",
        "flex",
        "flex-wrap",
        "items-center",
        "justify-between",
        "gap-x-4",
        "gap-y-1",
      );
      expect(row()).not.toHaveClass("min-h-14");
      expect(row()).toContainElement(screen.getByText(contact.phone.display));
    });

    it("HS-8.b the number and the call link never break internally", () => {
      render(<Hero />);
      expect(screen.getByText(contact.phone.display)).toHaveClass(
        "whitespace-nowrap",
      );
      expect(callLink()).toHaveClass("whitespace-nowrap");
    });

    it("HS-8.c the no-wrap stays local: the WhatsApp CTA does not get it", () => {
      render(<Hero />);
      expect(
        screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` }),
      ).not.toHaveClass("whitespace-nowrap");
    });

    it("HS-8.d keeps both hit areas and the card bottom padding that replaces the row min-height", () => {
      const { container } = render(<Hero />);
      expect(callLink()).toHaveClass("min-h-11");
      expect(
        screen.getByRole("link", { name: `${hero.whatsappCta}${newTabHint}` }),
      ).toHaveClass("min-h-15");
      expect(card(container)).toHaveClass("pb-4.5", "wide:pb-6.5");
    });
  });

  it("LS-B1 the root is a region named by the h1, not a header or banner", () => {
    const { container } = render(<Hero />);
    const region = screen.getByRole("region", { name: hero.name });
    expect(region.tagName).toBe("SECTION");
    expect(region).toHaveAttribute("aria-labelledby", "hero-name");
    expect(container.querySelector("header")).toBeNull();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

describe("Hero motion classes (PM-1)", () => {
  it("PM-1.a puts enter-card on the card article only", () => {
    const { container } = render(<Hero />);
    const targets = container.querySelectorAll(".enter-card");
    expect(targets).toHaveLength(1);
    expect(targets[0]).toBe(card(container));
    expect(card(container).tagName).toBe("ARTICLE");
  });

  it("PM-1.b puts enter-note on the note paragraph only", () => {
    const { container } = render(<Hero />);
    const targets = container.querySelectorAll(".enter-note");
    expect(targets).toHaveLength(1);
    expect(targets[0]).toHaveTextContent(hero.note);
    expect(targets[0]!.tagName).toBe("P");
  });
});
