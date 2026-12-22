import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Services } from "@/components/sections/Services";
import { services } from "@/content/services";

describe("Services", () => {
  it("SS-2 is a region named by its h2", () => {
    render(<Services />);
    const region = screen.getByRole("region", { name: "En qué te ayudo" });
    expect(region).toHaveAttribute("aria-labelledby", "services-title");
  });

  it("SS-2.a has one h2 and exactly two h3 with text-only names, in order", () => {
    render(<Services />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    const h3 = screen.getAllByRole("heading", { level: 3 });
    expect(h3.map((h) => h.textContent)).toEqual(
      services.items.map((i) => i.title),
    );
    expect(h3).toHaveLength(2);
    for (const item of services.items) {
      const heading = screen.getByRole("heading", { level: 3, name: item.title });
      expect(heading).toHaveAccessibleName(item.title);
      expect(heading.querySelector("svg")).toBeNull();
    }
  });

  it("SS-3.a each service header row has exactly one decorative svg", () => {
    render(<Services />);
    for (const heading of screen.getAllByRole("heading", { level: 3 })) {
      const row = heading.parentElement as HTMLElement;
      expect(row.querySelectorAll("svg")).toHaveLength(1);
      const svg = row.querySelector("svg");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("focusable", "false");
      expect(svg).not.toHaveAttribute("role");
      expect(svg?.querySelector("title")).toBeNull();
    }
  });

  it("SS-3.b exposes no img role", () => {
    render(<Services />);
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("SS-2.c shows each description once", () => {
    render(<Services />);
    for (const item of services.items) {
      expect(screen.getAllByText(item.description)).toHaveLength(1);
    }
  });

  it("SS-2.d SS-2.c lists three examples per service, label in strong", () => {
    render(<Services />);
    const lists = screen.getAllByRole("list");
    expect(lists).toHaveLength(2);
    const rendered = lists.map((list) => {
      const items = within(list).getAllByRole("listitem");
      expect(items).toHaveLength(3);
      return items.map((li) => [li.textContent, li.querySelector("strong")?.textContent]);
    });
    expect(rendered).toEqual(
      services.items.map((item) =>
        item.examples.map((e) => [`${e.label}: ${e.text}`, `${e.label}:`]),
      ),
    );
  });

  it("SS-2.e has no link, button or other interactive element", () => {
    const { container } = render(<Services />);
    expect(
      container.querySelectorAll("a, button, input, form, [tabindex]"),
    ).toHaveLength(0);
  });

  it("SS-4.c does not render the services as cards", () => {
    const { container } = render(<Services />);
    expect(container.querySelectorAll('[data-surface="card"]')).toHaveLength(0);
    const source = readFileSync("src/components/sections/Services.tsx", "utf8");
    expect(source).not.toMatch(/data-surface|rounded-card|shadow-desk|bg-card/);
  });

  it("SS-1.c does not hard-code the copy in the component", () => {
    const source = readFileSync("src/components/sections/Services.tsx", "utf8");
    const strings = [
      services.title,
      ...services.items.flatMap((i) => [
        i.title,
        i.description,
        ...i.examples.flatMap((e) => [e.label, e.text]),
      ]),
    ];
    for (const value of strings) {
      expect(source, value).not.toContain(value);
    }
  });
});

describe("Services motion classes (PM-2.c)", () => {
  it("reveals the heading and each service column, never the section", () => {
    const { container } = render(<Services />);
    const revealed = [...container.querySelectorAll(".reveal")];
    expect(revealed).toHaveLength(1 + services.items.length);
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("reveal");
    const columns = revealed.filter((el) => el.tagName === "DIV");
    expect(columns).toHaveLength(services.items.length);
    for (const column of columns) {
      expect(column.querySelector("h3")).not.toBeNull();
    }
    expect(container.querySelector("section")).not.toHaveClass("reveal");
  });
});
