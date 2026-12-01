import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Heading } from "@/components/atoms/Heading";

describe("Heading", () => {
  it("UA-3.a renders display as a level 1 heading with the display class", () => {
    render(
      <Heading variant="display" as="h1">
        Ignacio
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "Ignacio" });
    expect(heading).toHaveClass("text-display", "wide:text-display-wide");
  });

  it("UA-3.b renders title as a level 3 heading with the title class", () => {
    render(
      <Heading variant="title" as="h3">
        Webs
      </Heading>,
    );
    expect(screen.getByRole("heading", { level: 3 })).toHaveClass("text-title");
  });

  it("UA-3.c gives each variant a distinct class set and a valid element", () => {
    const variants = ["display", "headline", "title", "title-step"] as const;
    const classSets = variants.map((variant) => {
      const { unmount, container } = render(
        <Heading variant={variant} as="h2">
          {variant}
        </Heading>,
      );
      const node = container.firstElementChild as HTMLElement;
      expect(node.tagName).toBe("H2");
      const className = node.className;
      unmount();
      return className;
    });
    expect(new Set(classSets).size).toBe(variants.length);
  });

  it("limits headline measure and balances wrapping", () => {
    render(
      <Heading variant="headline" as="h2">
        Titular
      </Heading>,
    );
    expect(screen.getByRole("heading")).toHaveClass("text-balance", "max-w-[20ch]");
  });

  it("merges className and forwards props", () => {
    render(
      <Heading variant="title" as="h2" className="mt-4" id="x">
        A
      </Heading>,
    );
    const heading = screen.getByRole("heading");
    expect(heading).toHaveClass("text-title", "mt-4");
    expect(heading).toHaveAttribute("id", "x");
  });
});
