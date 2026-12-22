import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { About } from "@/components/sections/About";
import { about } from "@/content/about";

describe("About", () => {
  it("AB-2.a is a region named by its single h2, with no h1 or h3", () => {
    render(<About />);
    const region = screen.getByRole("region", { name: about.title });
    expect(region).toHaveAttribute("aria-labelledby", "about-title");
    const h2 = screen.getByRole("heading", { level: 2 });
    expect(h2).toHaveTextContent(about.title);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("AB-2.b shows both paragraphs once, in order, after the h2", () => {
    render(<About />);
    const [first, second] = about.paragraphs;
    const p1 = screen.getByText(first);
    const p2 = screen.getByText(second);
    expect(screen.getAllByText(first)).toHaveLength(1);
    expect(screen.getAllByText(second)).toHaveLength(1);
    expect(p1.tagName).toBe("P");
    expect(p2.tagName).toBe("P");
    const follows = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(
      screen.getByRole("heading").compareDocumentPosition(p1) & follows,
    ).toBeTruthy();
    expect(p1.compareDocumentPosition(p2) & follows).toBeTruthy();
  });

  it("AB-2.c lists the three facts in one ul, in order, as non-headings", () => {
    render(<About />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([...about.facts]);
    expect(items[0]!.parentElement!.tagName).toBe("UL");
  });

  it("AB-4.b/c shows one lazy, non-linked portrait with the approved alt", () => {
    render(<About />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(1);
    const img = images[0]!;
    expect(img).toHaveAttribute("alt", about.portraitAlt);
    expect(img).toHaveAttribute("src", "/about/ignacio.webp");
    expect(img).toHaveAttribute("width", "800");
    expect(img).toHaveAttribute("height", "1000");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    expect(img).not.toHaveAttribute("fetchpriority");
    expect(img.closest("a")).toBeNull();
  });

  it("AB-2.d / AB-3.a has no interactive element and IC Grupo is plain text", () => {
    const { container } = render(<About />);
    expect(
      container.querySelectorAll("a, button, form, iframe, input, [href]"),
    ).toHaveLength(0);
    const region = screen.getByRole("region", { name: about.title });
    expect(within(region).getAllByText(/IC Grupo/)).toHaveLength(1);
    expect(region.textContent?.match(/IC Grupo/g)).toHaveLength(1);
  });

  it("AB-5.b renders no card and AB-1.b hard-codes no copy", () => {
    const { container } = render(<About />);
    expect(container.querySelector('[data-surface="card"]')).toBeNull();
    expect(
      [...container.querySelectorAll("[id]")].map((el) => el.id),
    ).toEqual(["about-title"]);
    const source = readFileSync("src/components/sections/About.tsx", "utf8");
    expect(source).not.toMatch(/data-surface|use client|priority|fetchPriority/);
    for (const value of [
      about.title,
      ...about.paragraphs,
      ...about.facts,
      about.portraitAlt,
    ]) {
      expect(source, value).not.toContain(value);
    }
  });
});

describe("About motion classes (PM-2.c)", () => {
  it("reveals portrait, heading, both paragraphs and each fact, never the section", () => {
    const { container } = render(<About />);
    const revealed = [...container.querySelectorAll(".reveal")];
    expect(revealed).toHaveLength(4 + about.facts.length);
    expect(screen.getByRole("img")).toHaveClass("reveal");
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("reveal");
    for (const paragraph of container.querySelectorAll("p")) {
      expect(paragraph).toHaveClass("reveal");
    }
    for (const li of screen.getAllByRole("listitem")) {
      expect(li).toHaveClass("reveal");
    }
    expect(container.querySelector("section")).not.toHaveClass("reveal");
  });
});
