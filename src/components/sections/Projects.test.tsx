import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Projects } from "@/components/sections/Projects";
import { projects } from "@/content/projects";

describe("Projects", () => {
  it("PJ-2.a is a region named by its single h2", () => {
    render(<Projects />);
    const region = screen.getByRole("region", { name: projects.title });
    expect(region).toHaveAttribute("aria-labelledby", "projects-title");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
  });

  it("PJ-2.b shows the intro once, after the h2 and before the list", () => {
    render(<Projects />);
    const intro = screen.getByText(projects.intro);
    expect(screen.getAllByText(projects.intro)).toHaveLength(1);
    expect(
      screen
        .getByRole("heading", { level: 2 })
        .compareDocumentPosition(intro) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      intro.compareDocumentPosition(screen.getAllByRole("article")[0]!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("PJ-2.c has the project names as h3 in order", () => {
    render(<Projects />);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(projects.items.map((i) => i.name));
  });

  it("PJ-2 groups the projects in one semantic list, one article per item", () => {
    render(<Projects />);
    const list = screen.getByRole("list");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(projects.items.length);
    items.forEach((li) => {
      expect(within(li).getAllByRole("article")).toHaveLength(1);
    });
  });

  it("PJ-2.d shows problem then solution once per project", () => {
    render(<Projects />);
    const articles = screen.getAllByRole("article");
    expect(articles).toHaveLength(projects.items.length);
    articles.forEach((article, i) => {
      const item = projects.items[i]!;
      const problem = within(article).getByText(item.problem);
      const solution = within(article).getByText(item.solution);
      expect(within(article).getAllByText(item.problem)).toHaveLength(1);
      expect(
        problem.compareDocumentPosition(solution) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });

  it("PJ-4.b/c has one lazy, non-linked content image per project", () => {
    const { container } = render(<Projects />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(projects.items.length);
    images.forEach((img, i) => {
      const item = projects.items[i]!;
      expect(img).toHaveAttribute("src", `/projects/${item.id}.webp`);
      expect(img).toHaveAttribute("alt", item.alt);
      expect(img).toHaveAttribute("width", "1200");
      expect(img).toHaveAttribute("height", "900");
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("decoding", "async");
      expect(img).not.toHaveAttribute("fetchpriority");
      expect(img.closest("a")).toBeNull();
      const article = img.closest("article")!;
      expect(
        img.compareDocumentPosition(within(article).getByRole("heading")) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
    expect(container.querySelectorAll('img[alt=""]')).toHaveLength(0);
  });

  it("PJ-2.e has no link, button, iframe, video, h1 or extra anchor id", () => {
    const { container } = render(<Projects />);
    expect(
      container.querySelectorAll("a, button, iframe, video, h1, [href]"),
    ).toHaveLength(0);
    expect(
      [...container.querySelectorAll("[id]")].map((el) => el.id),
    ).toEqual(["projects-title"]);
  });

  it("PJ-3 alternates the image side from the wide breakpoint", () => {
    render(<Projects />);
    const [first, second] = screen.getAllByRole("img");
    expect(first!.className).not.toContain("wide:order-2");
    expect(second!.className).toContain("wide:order-2");
    const articles = screen.getAllByRole("article");
    expect(articles[0]!.className).toContain("wide:grid-cols-[1.1fr_1fr]");
    expect(articles[1]!.className).toContain("wide:grid-cols-[1fr_1.1fr]");
  });

  it("PJ-3.d renders no cards and PJ-1.b hard-codes no copy", () => {
    const { container } = render(<Projects />);
    expect(container.querySelector('[data-surface="card"]')).toBeNull();
    const source = readFileSync("src/components/sections/Projects.tsx", "utf8");
    expect(source).not.toMatch(/shadow|data-surface/);
    // Project names equal their ids (image keys and paths), so they are not checked.
    const values = [
      projects.title,
      projects.intro,
      ...projects.items.flatMap((i) => [i.problem, i.solution, i.alt]),
    ];
    for (const value of values) expect(source, value).not.toContain(value);
  });
});

describe("Projects motion classes (PM-2.c)", () => {
  it("reveals the heading, the intro and each article, never the section", () => {
    const { container } = render(<Projects />);
    const revealed = [...container.querySelectorAll(".reveal")];
    expect(revealed).toHaveLength(2 + projects.items.length);
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("reveal");
    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(projects.items.length);
    for (const article of articles) expect(article).toHaveClass("reveal");
    expect(container.querySelector("section")).not.toHaveClass("reveal");
  });
});
