import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test("shows the placeholder heading", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Ignacio Jiménez" }),
    ).toBeVisible();
  });

  test("declares Spanish as the document language", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });
});
