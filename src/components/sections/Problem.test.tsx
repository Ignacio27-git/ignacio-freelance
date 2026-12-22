import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Problem } from "@/components/sections/Problem";
import { problem } from "@/content/problem";

describe("Problem", () => {
  it("PS-2.b is a region named by its heading", () => {
    render(<Problem />);
    const region = screen.getByRole("region", { name: problem.title });
    expect(region).toHaveAttribute("aria-labelledby", "problem-title");
    expect(region.querySelector("#problem-title")).toHaveTextContent(
      problem.title,
    );
  });

  it("PS-2.a has one h2 with the exact title and no h1 or h3", () => {
    render(<Problem />);
    const h2 = screen.getAllByRole("heading", { level: 2 });
    expect(h2).toHaveLength(1);
    expect(h2[0]).toHaveAccessibleName(problem.title);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("PS-2.d shows the lead once, before the list", () => {
    render(<Problem />);
    expect(screen.getAllByText(problem.lead)).toHaveLength(1);
    expect(
      screen.getByText(problem.lead).compareDocumentPosition(screen.getByRole("list")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("PS-2.c lists the six tasks in order", () => {
    render(<Problem />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(6);
    expect(items.map((li) => li.textContent)).toEqual([...problem.tasks]);
  });

  it("PS-2.e has no link, button or interactive element", () => {
    const { container } = render(<Problem />);
    expect(
      container.querySelectorAll("a, button, input, form, [tabindex]"),
    ).toHaveLength(0);
  });

  it("PS-1.b does not hard-code the copy in the component", () => {
    const source = readFileSync("src/components/sections/Problem.tsx", "utf8");
    for (const value of [problem.title, problem.lead, ...problem.tasks]) {
      expect(source, value).not.toContain(value);
    }
  });
});

describe("Problem motion classes (PM-2.c)", () => {
  it("reveals the heading, the lead and each task, never the section", () => {
    const { container } = render(<Problem />);
    const revealed = [...container.querySelectorAll(".reveal")];
    expect(revealed).toHaveLength(2 + problem.tasks.length);
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("reveal");
    expect(container.querySelector("p")).toHaveClass("reveal");
    for (const li of screen.getAllByRole("listitem")) {
      expect(li).toHaveClass("reveal");
    }
    expect(container.querySelector("section")).not.toHaveClass("reveal");
  });
});
