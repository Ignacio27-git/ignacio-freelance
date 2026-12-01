import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/politica-privacidad/page";
import { legalRoutes } from "@/config/legal";
import { privacy } from "@/content/legal/privacy";

describe("politica-privacidad route", () => {
  it("LP-1.b lives in the folder named by legalRoutes", () => {
    const file = join(process.cwd(), "src/app", legalRoutes.privacy, "page.tsx");
    expect(existsSync(file)).toBe(true);
  });

  it("LP-2.a exports Spanish metadata, noindex and follow", () => {
    expect(metadata.title).toBe(privacy.metaTitle);
    expect(metadata.description).toBe(privacy.description);
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("SM-2.1 declares its own canonical path", () => {
    expect(metadata.alternates).toEqual({ canonical: legalRoutes.privacy });
  });

  it("SM-3.1 sets og:url equal to its canonical", () => {
    expect(metadata.openGraph).toMatchObject({
      url: legalRoutes.privacy,
      type: "website",
    });
  });

  it("renders the Política de privacidad h1", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Política de privacidad" }),
    ).toBeInTheDocument();
  });
});
