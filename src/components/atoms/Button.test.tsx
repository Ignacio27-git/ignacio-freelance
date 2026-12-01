import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";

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

  it("UA-1.c primary has the green background and secondary does not", () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </>,
    );
    const primary = screen.getByRole("button", { name: "Primary" });
    const secondary = screen.getByRole("button", { name: "Secondary" });
    expect(primary).toHaveClass("bg-green", "text-on-green");
    expect(secondary).not.toHaveClass("bg-green");
    expect(secondary.className).not.toMatch(/(^|\s)bg-/);
  });

  it("UA-1.d default is 60px/20px and dock is 52px/18px, never below 44px", () => {
    render(
      <>
        <Button>Default</Button>
        <Button size="dock">Dock</Button>
        <Button variant="secondary">Link-like</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Default" })).toHaveClass(
      "min-h-15",
      "text-action",
    );
    expect(screen.getByRole("button", { name: "Dock" })).toHaveClass(
      "min-h-13",
      "text-action-dock",
    );
    expect(screen.getByRole("button", { name: "Link-like" })).toHaveClass(
      "min-h-11",
    );
  });

  it("UA-1.e adds noopener noreferrer for target _blank", () => {
    render(
      <Button href="https://example.com" target="_blank" rel="nofollow">
        Fuera
      </Button>,
    );
    const rel = screen.getByRole("link", { name: "Fuera" }).getAttribute("rel");
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
    expect(rel).toContain("nofollow");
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
    expect(screen.getByTestId("b")).toHaveClass("w-full", "bg-green");
  });
});
