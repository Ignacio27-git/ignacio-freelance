import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Process } from "@/components/sections/Process";
import { howIWork } from "@/content/process";

describe("Process", () => {
  it("PR-2.a is a region named by its single h2", () => {
    render(<Process />);
    const region = screen.getByRole("region", { name: howIWork.title });
    expect(region).toHaveAttribute("aria-labelledby", "process-title");
    const h2 = screen.getAllByRole("heading", { level: 2 });
    expect(h2).toHaveLength(1);
    expect(h2[0]).toHaveAccessibleName(howIWork.title);
  });

  it("PR-2.b has three h3 step titles in order", () => {
    render(<Process />);
    const h3 = screen.getAllByRole("heading", { level: 3 });
    expect(h3.map((h) => h.textContent)).toEqual(
      howIWork.steps.map((s) => s.title),
    );
  });

  it("PR-2.c is one ordered list of three steps, title then text once", () => {
    const { container } = render(<Process />);
    expect(container.querySelectorAll("ol")).toHaveLength(1);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    items.forEach((li, i) => {
      const step = howIWork.steps[i]!;
      expect(within(li).getAllByText(step.description)).toHaveLength(1);
      expect(within(li).getByRole("heading", { level: 3 })).toHaveTextContent(
        step.title,
      );
      const numeral = li.querySelector("[aria-hidden='true']");
      expect(numeral?.textContent).toBe(String(i + 1));
      expect(
        within(li).getByRole("heading", { level: 3 }).textContent,
      ).not.toContain(String(i + 1));
    });
  });

  it("PR-2.d has no link, button, image, svg or h1", () => {
    const { container } = render(<Process />);
    expect(
      container.querySelectorAll("a, button, img, svg, input, form, h1"),
    ).toHaveLength(0);
  });

  it("PR-3.c renders ruled steps, not cards", () => {
    const { container } = render(<Process />);
    expect(container.querySelector('[data-surface="card"]')).toBeNull();
    const source = readFileSync("src/components/sections/Process.tsx", "utf8");
    expect(source).not.toMatch(/shadow|rounded|data-surface/);
  });

  it("PR-1.b does not hard-code the copy in the component", () => {
    const source = readFileSync("src/components/sections/Process.tsx", "utf8");
    const values = [
      howIWork.title,
      ...howIWork.steps.flatMap((s) => [s.title, s.description]),
    ];
    for (const value of values) expect(source, value).not.toContain(value);
  });
});

describe("Process motion classes (PM-2.c)", () => {
  it("reveals the heading and each step, never the section or the list", () => {
    const { container } = render(<Process />);
    const revealed = [...container.querySelectorAll(".reveal")];
    expect(revealed).toHaveLength(1 + howIWork.steps.length);
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("reveal");
    for (const li of screen.getAllByRole("listitem")) {
      expect(li).toHaveClass("reveal");
    }
    expect(container.querySelector("ol")).not.toHaveClass("reveal");
    expect(container.querySelector("section")).not.toHaveClass("reveal");
  });
});
