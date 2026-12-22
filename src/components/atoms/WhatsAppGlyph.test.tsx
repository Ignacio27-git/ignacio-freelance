import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WhatsAppGlyph } from "@/components/atoms/WhatsAppGlyph";

describe("WhatsAppGlyph", () => {
  it("FCB-4.a is a decorative filled svg in a 24x24 box", () => {
    const { container } = render(<WhatsAppGlyph />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(svg).not.toHaveAttribute("role");
  });

  it("FCB-4.a draws one filled path with no stroke or hex colour", () => {
    const { container } = render(<WhatsAppGlyph />);
    const paths = container.querySelectorAll("path");
    expect(paths).toHaveLength(1);
    expect(paths[0]!.getAttribute("d")).toMatch(/^M17\.472 14\.382c/);
    expect(container.innerHTML).not.toMatch(/stroke|#[0-9a-fA-F]{3,8}\b/);
  });

  it("is 28px by default and lets the caller override attributes", () => {
    const { container, rerender } = render(<WhatsAppGlyph />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "28");
    expect(container.querySelector("svg")).toHaveAttribute("height", "28");
    rerender(<WhatsAppGlyph width={20} height={20} className="x" />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "20");
    expect(container.querySelector("svg")).toHaveClass("x");
  });
});
