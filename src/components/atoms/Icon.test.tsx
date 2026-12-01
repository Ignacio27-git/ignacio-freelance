import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "@/components/atoms/Icon";

function svgOf(container: HTMLElement): SVGElement {
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("no svg rendered");
  return svg;
}

describe("Icon", () => {
  it("UA-4.a renders a 22px decorative stroke icon", () => {
    const { container } = render(<Icon name="phone" />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "22");
    expect(svg).toHaveAttribute("height", "22");
    expect(svg).toHaveAttribute("fill", "none");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("stroke-width", "1.8");
    expect(svg).toHaveAttribute("stroke-linecap", "round");
    expect(svg).toHaveAttribute("stroke-linejoin", "round");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
  });

  it("UA-4.b renders distinct non-empty shapes for each name", () => {
    const names = ["chat", "phone", "globe", "browser", "loop"] as const;
    const markups = names.map((name) => {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = svgOf(container);
      expect(svg.querySelectorAll("path, circle").length).toBeGreaterThan(0);
      const markup = svg.innerHTML;
      unmount();
      return markup;
    });
    expect(new Set(markups).size).toBe(5);
  });

  it.each(["browser", "loop"] as const)(
    "UA-4.e %s is a decorative 24x24 stroke icon without a title",
    (name) => {
      const { container } = render(<Icon name={name} />);
      const svg = svgOf(container);
      expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
      expect(svg).toHaveAttribute("fill", "none");
      expect(svg).toHaveAttribute("stroke", "currentColor");
      expect(svg).toHaveAttribute("stroke-width", "1.8");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("focusable", "false");
      expect(svg.querySelectorAll("path, circle").length).toBeGreaterThan(0);
      expect(svg.querySelector("title")).toBeNull();
      expect(svg).not.toHaveAttribute("role");
    },
  );

  it("UA-4.f the browser icon is not the globe", () => {
    const html = (name: "browser" | "globe") => {
      const { container, unmount } = render(<Icon name={name} />);
      const markup = svgOf(container).innerHTML;
      unmount();
      return markup;
    };
    expect(html("browser")).not.toBe(html("globe"));
  });

  it("UA-4.g the browser icon takes an accessible name when labelled", () => {
    const { container } = render(<Icon name="browser" aria-label="Web" />);
    expect(screen.getByRole("img", { name: "Web" })).toBeInTheDocument();
    expect(svgOf(container)).not.toHaveAttribute("aria-hidden");
  });

  it("UA-4.h adds no icon library dependency", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(names.filter((n) => /lucide|icon|heroicons|feather/i.test(n))).toEqual(
      [],
    );
  });

  it("UA-4.c exposes an accessible name when labelled", () => {
    const { container } = render(<Icon name="chat" aria-label="WhatsApp" />);
    expect(screen.getByRole("img", { name: "WhatsApp" })).toBeInTheDocument();
    expect(svgOf(container)).not.toHaveAttribute("aria-hidden");
  });

  it("names the icon from a title element", () => {
    render(<Icon name="globe" title="Compartir" />);
    expect(screen.getByRole("img", { name: "Compartir" })).toBeInTheDocument();
  });

  it("UA-4.d carries no fixed colour besides currentColor", () => {
    const { container } = render(<Icon name="chat" />);
    const svg = svgOf(container);
    expect(svg).not.toHaveAttribute("color");
    expect(svg.outerHTML).not.toMatch(/#[0-9a-f]{3,8}|rgb\(/i);
  });

  it("merges className", () => {
    const { container } = render(<Icon name="chat" className="shrink-0" />);
    expect(svgOf(container)).toHaveClass("shrink-0");
  });
});
