import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { problem } from "@/content/problem";
import { services } from "@/content/services";

describe("Home page", () => {
  it("HS-2.a renders a single level-1 heading with the owner name", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent("Ignacio Jiménez");
  });

  it("HP-2.a has the heading outline h1, h2, h2, h3, h3 in document order", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading");
    expect(
      headings.map((h) => [Number(h.tagName.slice(1)), h.textContent]),
    ).toEqual([
      [1, "Ignacio Jiménez"],
      [2, problem.title],
      [2, services.title],
      [3, services.items[0].title],
      [3, services.items[1].title],
    ]);
    for (const h of headings) expect(h.querySelector("svg")).toBeNull();
  });

  it("HP-1.a orders hero, problem, services and dock inside main", () => {
    render(<Home />);

    const main = screen.getByRole("main");
    expect([...main.children]).toEqual([
      screen.getByRole("heading", { level: 1 }).closest("header"),
      screen.getByRole("region", { name: problem.title }),
      screen.getByRole("region", { name: services.title }),
      screen.getByTestId("whatsapp-dock"),
    ]);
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

  it("HP-3 adds no link, button, form, input or iframe in the new sections", () => {
    const { container } = render(<Home />);
    expect(
      container.querySelectorAll("button, form, input, iframe"),
    ).toHaveLength(0);
    for (const name of [problem.title, services.title]) {
      const region = screen.getByRole("region", { name });
      expect(region.querySelectorAll("a")).toHaveLength(0);
    }
    expect(container.querySelectorAll("a")).toHaveLength(3);
  });
});
