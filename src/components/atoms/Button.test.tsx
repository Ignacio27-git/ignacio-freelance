import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { newTabHint } from "@/content/a11y";

describe("Button", () => {
  it("UA-1.a renders a link when href is given", () => {
    render(<Button href="https://wa.me/34600000000">Escribir</Button>);
    expect(screen.getByRole("link", { name: "Escribir" })).toHaveAttribute(
      "href",
      "https://wa.me/34600000000",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("UA-1.b renders a typed button that fires onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Enviar</Button>);
    const button = screen.getByRole("button", { name: "Enviar" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("allows overriding the button type and disabling it", () => {
    render(
      <Button type="submit" disabled>
        Ir
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Ir" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toBeDisabled();
  });

  it("UA-1.c primary has the accent background and secondary does not", () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </>,
    );
    const primary = screen.getByRole("button", { name: "Primary" });
    const secondary = screen.getByRole("button", { name: "Secondary" });
    expect(primary).toHaveClass("bg-accent", "text-on-accent");
    expect(secondary).not.toHaveClass("bg-accent");
    expect(secondary.className).not.toMatch(/(^|\s)bg-/);
  });

  it("UA-1.d primary is 60px/20px, secondary 44px, and no dock size exists", () => {
    render(
      <>
        <Button>Default</Button>
        {/* @ts-expect-error the dock size was removed (FCB-10) */}
        <Button size="dock">Legacy</Button>
        <Button variant="secondary">Link-like</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Default" })).toHaveClass(
      "min-h-15",
      "text-action",
    );
    expect(screen.getByRole("button", { name: "Link-like" })).toHaveClass(
      "min-h-11",
      "text-action",
    );
    const legacy = screen.getByRole("button", { name: "Legacy" });
    expect(legacy).toHaveClass("min-h-15", "text-action");
    expect(legacy.className).not.toMatch(/min-h-13|text-action-dock/);
  });

  it("UA-1.e adds noopener noreferrer for target _blank", () => {
    render(
      <Button href="https://example.com" target="_blank" rel="nofollow">
        Fuera
      </Button>,
    );
    const rel = screen.getByRole("link", { name: /^Fuera/ }).getAttribute("rel");
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
    expect(rel).toContain("nofollow");
  });

  it("UA-1.e default target _blank without rel is exactly noopener noreferrer", () => {
    render(
      <Button href="https://example.com" target="_blank">
        Fuera
      </Button>,
    );
    expect(screen.getByRole("link", { name: /^Fuera/ })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("UA-1.h allowReferrer with target _blank renders rel exactly noopener", () => {
    render(
      <Button href="/whatsapp" target="_blank" allowReferrer>
        Escribir
      </Button>,
    );
    const link = screen.getByRole("link", { name: /^Escribir/ });
    expect(link.getAttribute("rel")).toBe("noopener");
    expect(link).not.toHaveAttribute("allowreferrer");
  });

  it("UA-1.h allowReferrer without target _blank adds no rel", () => {
    render(
      <Button href="/llamar" allowReferrer>
        Llamar
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Llamar" })).not.toHaveAttribute(
      "rel",
    );
  });

  it("UA-1.h allowReferrer does not duplicate a caller rel token", () => {
    render(
      <Button href="/x" target="_blank" rel="noopener" allowReferrer>
        X
      </Button>,
    );
    expect(screen.getByRole("link", { name: /^X/ })).toHaveAttribute(
      "rel",
      "noopener",
    );
  });

  it("UA-1.f is focusable and applies no inline outline suppression (DT-7.b)", () => {
    render(<Button>Foco</Button>);
    const button = screen.getByRole("button", { name: "Foco" });
    button.focus();
    expect(button).toHaveFocus();
    expect(button.getAttribute("style") ?? "").not.toMatch(/outline/);
    expect(button.className).not.toContain("outline-none");
  });

  it("UA-1.g keeps the accessible name when an icon is nested", () => {
    const { container } = render(
      <Button href="#">
        <Icon name="chat" />
        Escribir
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Escribir" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("merges className and forwards extra props", () => {
    render(
      <Button className="w-full" data-testid="b">
        X
      </Button>,
    );
    expect(screen.getByTestId("b")).toHaveClass("w-full", "bg-accent");
  });

  it("LS-B2 target _blank appends a visually hidden hint after the label", () => {
    render(
      <Button href="/whatsapp" target="_blank">
        Escribir
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAccessibleName(`Escribir${newTabHint}`);
    expect(link.textContent?.startsWith("Escribir")).toBe(true);
    const hint = link.querySelector(".sr-only");
    expect(hint).toHaveTextContent(newTabHint);
    expect(link.lastElementChild).toBe(hint);
  });

  it("LS-B2 gives no hint without target _blank (tel and internal links)", () => {
    render(
      <>
        <Button href="tel:+34600000000">Llamar</Button>
        <Button href="/llamar" target="_self">
          Interno
        </Button>
      </>,
    );
    expect(screen.getByRole("link", { name: "Llamar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Interno" })).toBeInTheDocument();
    expect(document.querySelector(".sr-only")).toBeNull();
  });

  it("DS-B4 primary darkens when pressed and keeps the motion-safe scale", () => {
    render(<Button>Primary</Button>);
    expect(screen.getByRole("button")).toHaveClass(
      "active:bg-accent-deep",
      "motion-safe:active:scale-[0.985]",
    );
  });

  it("PM-6 transitions background-color at 200ms and scale at 160ms on the single curve", () => {
    render(<Button>Primary</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass(
      "transition-[background-color,scale]",
      "duration-[200ms,160ms]",
      "ease-out-expo",
    );
    // Tailwind compiles scale-* to the `scale` property, so `transform` would
    // never animate the press.
    expect(button.className).not.toMatch(/transition-\[[^\]]*transform/);
  });

  it("PM-6 keeps the press scale behind motion-safe on the link form too", () => {
    render(<Button href="/x">Link</Button>);
    expect(screen.getByRole("link")).toHaveClass(
      "transition-[background-color,scale]",
      "motion-safe:active:scale-[0.985]",
    );
  });

  it("DS-B4 secondary underlines when pressed and has no pressed background", () => {
    render(<Button variant="secondary">Secondary</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("active:underline");
    expect(button.className).not.toMatch(/active:bg-/);
  });
});
