import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/sections/Footer";
import { legalRoutes } from "@/config/legal";
import { footer } from "@/content/footer";

describe("Footer", () => {
  it("SF-2.a renders one contentinfo landmark", () => {
    render(<Footer />);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
  });

  it("SF-2.b shows the copyright once, without digits or fiscal data", () => {
    render(<Footer />);
    const footerEl = screen.getByRole("contentinfo");
    expect(within(footerEl).getAllByText(footer.copyright)).toHaveLength(1);
    expect(footerEl.textContent).not.toMatch(/\d/);
    expect(footerEl.textContent).not.toMatch(/NIF|CIF|DNI|dirección/i);
  });

  it("SF-2.c has one Legal nav with the two links, in order, hrefs from the config", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Legal" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Aviso legal", legalRoutes.notice],
      ["Política de privacidad", legalRoutes.privacy],
    ]);
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/aviso-legal",
      "/politica-privacidad",
    ]);
    for (const a of links) expect(a).not.toHaveAttribute("target");
  });

  it("SF-2.d has no heading, contact link or price, and hard-codes no copy or route", () => {
    const { container } = render(<Footer />);
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(container.innerHTML).not.toMatch(/wa\.me|tel:/);
    expect(container.textContent ?? "").not.toMatch(
      /€|\beuros?\b|\bprecios?\b|\btarifas?\b/i,
    );
    const source = readFileSync("src/components/sections/Footer.tsx", "utf8");
    for (const value of [
      ...footer.links.map((l) => l.label),
      footer.copyright,
      footer.navLabel,
      "/aviso-legal",
      "/politica-privacidad",
    ]) {
      expect(source, value).not.toContain(value);
    }
    expect(source).not.toMatch(/use client/);
  });
});
