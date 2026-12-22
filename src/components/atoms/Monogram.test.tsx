import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Monogram } from "@/components/atoms/Monogram";

describe("Monogram", () => {
  it("UA-5.a renders decorative IJ in a 46px bordered circle", () => {
    const { container } = render(<Monogram />);
    const node = container.firstElementChild as HTMLElement;
    expect(node).toHaveTextContent("IJ");
    expect(node).toHaveAttribute("aria-hidden", "true");
    expect(node).toHaveClass(
      "size-11.5",
      "rounded-circle",
      "border-2",
      "border-accent",
      "bg-card",
      "text-accent",
      "font-extrabold",
    );
  });

  it("UA-5.b exposes the label as an image role", () => {
    const { container } = render(<Monogram label="Ignacio Jiménez" />);
    expect(
      screen.getByRole("img", { name: "Ignacio Jiménez" }),
    ).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute("aria-hidden");
  });

  it("merges className", () => {
    const { container } = render(<Monogram className="mx-auto" />);
    expect(container.firstElementChild).toHaveClass("mx-auto");
  });
});
