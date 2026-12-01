import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/aviso-legal/page";
import { legalRoutes } from "@/config/legal";
import { notice } from "@/content/legal/notice";

describe("aviso-legal route", () => {
  it("LP-1.b lives in the folder named by legalRoutes", () => {
    const file = join(process.cwd(), "src/app", legalRoutes.notice, "page.tsx");
    expect(existsSync(file)).toBe(true);
  });

  it("LP-2.a exports Spanish metadata, noindex and follow", () => {
    expect(metadata.title).toBe(notice.metaTitle);
    expect(metadata.description).toBe(notice.description);
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("SM-2.1 declares its own canonical path", () => {
    expect(metadata.alternates).toEqual({ canonical: legalRoutes.notice });
  });

  it("SM-3.1 sets og:url equal to its canonical", () => {
    expect(metadata.openGraph).toMatchObject({
      url: legalRoutes.notice,
      type: "website",
    });
  });

  it("renders the Aviso legal h1", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Aviso legal" }),
    ).toBeInTheDocument();
  });
});
