import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home page", () => {
  it("HS-2.a renders a single level-1 heading with the owner name", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent("Ignacio Jiménez");
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("composes the hero and the dock, with the dock last in main", () => {
    render(<Home />);

    const main = screen.getByRole("main");
    expect(main.lastElementChild).toBe(screen.getByTestId("whatsapp-dock"));
    expect(
      screen.getAllByRole("link", { name: "Escríbeme por WhatsApp" }),
    ).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Llamar ahora" })).toBeVisible();
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });

  it("HS-5.a shows no price or currency text", () => {
    const { container } = render(<Home />);
    expect(container.textContent ?? "").not.toMatch(
      /€|\beuros?\b|\bprecios?\b|\btarifas?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i,
    );
  });

  it("HS-4.c links only to internal contact routes", () => {
    const { container } = render(<Home />);
    const hrefs = [...container.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs.sort()).toEqual(["/llamar", "/whatsapp", "/whatsapp"]);
  });
});
