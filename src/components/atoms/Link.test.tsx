import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Link } from "@/components/atoms/Link";

describe("Link", () => {
  it("UA-2.a renders an anchor with href and merged className", () => {
    render(
      <Link href="/privacidad" className="text-on-desk-muted">
        Privacidad
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Privacidad" });
    expect(link).toHaveAttribute("href", "/privacidad");
    expect(link).toHaveClass("text-on-desk-muted", "min-h-11");
  });

  it("UA-2.b adds noopener noreferrer for external target _blank", () => {
    render(
      <Link href="https://example.com" target="_blank">
        Externo
      </Link>,
    );
    const rel = screen.getByRole("link").getAttribute("rel");
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
  });

  it("UA-2.b external target _blank is exactly noopener noreferrer", () => {
    render(
      <Link href="https://example.com" target="_blank">
        Externo
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("UA-2.c allowReferrer with target _blank is exactly noopener", () => {
    render(
      <Link href="https://example.com" target="_blank" allowReferrer>
        Externo
      </Link>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("rel")).toBe("noopener");
    expect(link).not.toHaveAttribute("allowreferrer");
  });

  it("allowReferrer without target _blank adds no rel", () => {
    render(
      <Link href="/x" allowReferrer>
        X
      </Link>,
    );
    expect(screen.getByRole("link")).not.toHaveAttribute("rel");
  });
});
