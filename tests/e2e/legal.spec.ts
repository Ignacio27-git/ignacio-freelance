import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PAGES = [
  { path: "/aviso-legal", file: "out/aviso-legal.html", h1: "Aviso legal" },
  {
    path: "/politica-privacidad",
    file: "out/politica-privacidad.html",
    h1: "Política de privacidad",
  },
] as const;

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const { path, file, h1 } of PAGES) {
  test.describe(`legal page ${path}`, () => {
    test("LP-1 is exported to out/ and answers 200", async ({ page }) => {
      expect(existsSync(file)).toBe(true);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
    });

    test("LP-3 has Spanish lang, one h1 and h2 sections", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(
        page.getByRole("heading", { level: 1, name: h1 }),
      ).toBeVisible();
      expect(await page.getByRole("heading", { level: 2 }).count()).toBeGreaterThan(0);
    });

    test("LP-2 ships the noindex, follow robots meta", () => {
      const html = readFileSync(file, "utf8");
      expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    });

    test("LP-8 keeps the Legal footer nav after main", async ({ page }) => {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Legal" });
      await expect(nav.getByRole("link")).toHaveCount(2);
      await expect(page.locator("body > footer")).toBeVisible();
    });

    test("the back link returns to the home page", async ({ page }) => {
      await page.goto(path);
      await page.getByRole("link", { name: "Volver al inicio" }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(
        page.getByRole("heading", { level: 1, name: "Ignacio Jiménez" }),
      ).toBeVisible();
    });

    test("shows no WhatsApp dock", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('[data-testid="whatsapp-dock"]')).toHaveCount(0);
    });

    test("LP-10 has no horizontal scroll at 390px", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      await expectNoHorizontalScroll(page);
    });
  });
}

test.describe("footer reachability", () => {
  for (const { path, h1 } of PAGES) {
    test(`LP-1.c the footer link from / loads ${path}`, async ({ page }) => {
      await page.goto("/");
      await page
        .getByRole("navigation", { name: "Legal" })
        .getByRole("link", { name: h1 })
        .click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(
        page.getByRole("heading", { level: 1, name: h1 }),
      ).toBeVisible();
    });
  }
});
