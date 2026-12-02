import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./support/axe";

// Always on: no env flag, no skip (launch-qa LQ-1.3). Both Playwright projects
// (mobile and desktop) run every route.
const ROUTES = [
  "/",
  "/aviso-legal",
  "/politica-privacidad",
  "/whatsapp",
  "/llamar",
] as const;

const REDIRECTS = new Set<string>(["/whatsapp", "/llamar"]);

for (const route of ROUTES) {
  test(`LQ-1 axe finds no WCAG A/AA violation on ${route}`, async ({ page }) => {
    // Freeze the redirect timer so the interstitial itself is scanned.
    if (REDIRECTS.has(route)) await page.clock.install();
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test("LQ-1 the gate fails and names the rule on an injected violation", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    const img = document.createElement("img");
    img.src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    document.body.append(img);
  });
  await expect(expectNoAxeViolations(page)).rejects.toThrow(/image-alt/);
});
