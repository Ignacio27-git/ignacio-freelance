import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "@/components/atoms/Text";

describe("Text", () => {
  it("UA-3.d defaults to a paragraph with the body class", () => {
    const { container } = render(<Text>Hola</Text>);
    const node = container.firstElementChild as HTMLElement;
    expect(node.tagName).toBe("P");
    expect(node).toHaveClass("text-body");
  });

  it("UA-3.d renders the label variant as a span by default", () => {
    const { container } = render(<Text variant="label">Teléfono</Text>);
    const node = container.firstElementChild as HTMLElement;
    expect(node.tagName).toBe("SPAN");
    expect(node).toHaveClass("text-label", "uppercase");
  });

  it("UA-3.c gives lead, body and label distinct class sets", () => {
    const variants = ["lead", "body", "label"] as const;
    const classSets = variants.map((variant) => {
      const { unmount, container } = render(<Text variant={variant}>x</Text>);
      const className = (container.firstElementChild as HTMLElement).className;
      unmount();
      return className;
    });
    expect(new Set(classSets).size).toBe(3);
    expect(classSets[0]).toContain("text-lead");
    expect(classSets[0]).toContain("wide:text-lead-wide");
  });

  it("allows overriding the element", () => {
    const { container } = render(
      <Text as="div" variant="lead">
        x
      </Text>,
    );
    expect((container.firstElementChild as HTMLElement).tagName).toBe("DIV");
  });

  it("merges className and forwards props", () => {
    render(
      <Text className="mt-2" data-testid="t">
        x
      </Text>,
    );
    expect(screen.getByTestId("t")).toHaveClass("text-body", "mt-2");
  });
});
