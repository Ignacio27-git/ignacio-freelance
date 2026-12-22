import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FloatingLink } from "@/components/atoms/FloatingLink";
import { Icon } from "@/components/atoms/Icon";
import { newTabHint } from "@/content/a11y";

describe("FloatingLink", () => {
  it("FCB-3.a names the link from the label with no hint on a same-tab link", () => {
    render(
      <FloatingLink href="/llamar" label="Llamar ahora" tone="card">
        <Icon name="phone" />
      </FloatingLink>,
    );
    const link = screen.getByRole("link", { name: "Llamar ahora" });
    expect(link).toHaveAttribute("href", "/llamar");
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("rel");
    expect(link.querySelector(".sr-only")?.textContent).toBe("Llamar ahora");
    expect(link.querySelectorAll(".sr-only")).toHaveLength(1);
  });

  it("FCB-2.b appends the new-tab hint after the label on _blank", () => {
    render(
      <FloatingLink
        href="/whatsapp"
        label="Escríbeme"
        tone="whatsapp"
        target="_blank"
        allowReferrer
      >
        <Icon name="chat" />
      </FloatingLink>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAccessibleName(`Escríbeme${newTabHint}`);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
    const hints = link.querySelectorAll(".sr-only");
    expect(hints).toHaveLength(2);
    expect(hints[1]).toHaveTextContent(newTabHint);
  });

  it("keeps noreferrer on _blank unless allowReferrer is set", () => {
    render(
      <FloatingLink href="/x" label="X" tone="card" target="_blank">
        <Icon name="phone" />
      </FloatingLink>,
    );
    expect(screen.getByRole("link").getAttribute("rel")).toBe(
      "noopener noreferrer",
    );
  });

  it("picks the surface per tone", () => {
    render(
      <>
        <FloatingLink href="/a" label="A" tone="whatsapp">
          <Icon name="chat" />
        </FloatingLink>
        <FloatingLink href="/b" label="B" tone="card">
          <Icon name="phone" />
        </FloatingLink>
      </>,
    );
    expect(screen.getByRole("link", { name: "A" })).toHaveClass(
      "bg-whatsapp",
      "text-on-accent",
    );
    expect(screen.getByRole("link", { name: "B" })).toHaveClass(
      "bg-card",
      "text-ink",
    );
    expect(screen.getByRole("link", { name: "B" })).not.toHaveClass(
      "bg-whatsapp",
    );
  });

  it("FCB-1/FCB-6 is a 56px circle with the two-tone ring and a 160ms motion-safe press", () => {
    render(
      <FloatingLink href="/a" label="A" tone="card">
        <Icon name="phone" />
      </FloatingLink>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveClass(
      "size-14",
      "rounded-circle",
      "shadow-desk",
      "pointer-events-auto",
      "focus-visible:outline-focus-on-desk",
      "focus-visible:ring-3",
      "focus-visible:ring-ink",
      "duration-[160ms]",
      "motion-safe:active:scale-[0.94]",
    );
    expect(link.className).not.toMatch(/(^|\s)active:scale/);
    expect(link.className).not.toContain("outline-none");
  });

  it("renders the decorative icon and adds no tabindex", () => {
    const { container } = render(
      <FloatingLink href="/a" label="A" tone="card">
        <Icon name="phone" />
      </FloatingLink>,
    );
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link")).not.toHaveAttribute("tabindex");
  });
});
