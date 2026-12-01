import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { contact } from "../../src/config/contact";
import { buildTelHref, buildWhatsAppUrl } from "../../src/lib/contact-links";

const WHATSAPP = buildWhatsAppUrl();
const TEL = buildTelHref();

const PAGES = [
  { path: "/whatsapp", file: "out/whatsapp.html", target: WHATSAPP },
  { path: "/llamar", file: "out/llamar.html", target: TEL },
] as const;

// The external target is never really visited: it is answered locally.
const WA_PAGE = {
  status: 200,
  contentType: "text/html",
  body: "<!doctype html><title>wa.me stub</title>",
};

for (const { path, file, target } of PAGES) {
  test.describe(`contact redirect ${path}`, () => {
    test("CR-1 is exported to out/ and answers 200", async ({ page }) => {
      expect(existsSync(file)).toBe(true);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
    });

    test("CR-8 ships the noindex, follow robots meta", () => {
      expect(readFileSync(file, "utf8")).toMatch(
        /<meta name="robots" content="noindex, follow"/,
      );
    });

    test("CR-4 renders a fallback anchor with the exact target", async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page.locator(`main a[href="${target}"]`)).toBeVisible();
    });

    test("CR-5 ships the noscript meta refresh in the HTML", () => {
      expect(readFileSync(file, "utf8")).toContain(
        `<noscript><meta http-equiv="refresh" content="0; url=${target}"/></noscript>`,
      );
    });

    test("CR-9 ships no analytics beacon", () => {
      expect(readFileSync(file, "utf8")).not.toMatch(/cloudflareinsights|beacon/i);
    });

    test("CR-10 keeps exactly one footer, the root layout one", async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(page.locator("main footer")).toHaveCount(0);
    });
  });
}

test.describe("/whatsapp", () => {
  test("CR-2.c has no text parameter in the file", () => {
    expect(readFileSync("out/whatsapp.html", "utf8")).not.toContain("text=");
  });

  test("CR-6.a shows the status and no number as text", async ({ page }) => {
    await page.goto("/whatsapp");
    await expect(page.getByRole("status")).toHaveText("Abriendo WhatsApp…");
    await expect(page.locator("main")).not.toContainText(
      contact.phone.display,
    );
  });

  test("CR-3.f redirects after load plus the delay, replacing history", async ({
    page,
  }) => {
    await page.route("https://wa.me/**", (route) => route.fulfill(WA_PAGE));
    await page.goto("/whatsapp");
    // `goto` resolves on load: the 1500 ms delay has not elapsed yet.
    await expect(page).toHaveURL(/\/whatsapp$/);
    await page.waitForURL(WHATSAPP);
    // `replace` leaves no /whatsapp entry behind the redirect.
    await page.goBack();
    expect(page.url()).not.toContain("/whatsapp");
  });
});

test.describe("/whatsapp without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("CR-5.a the noscript refresh reaches the target", async ({ page }) => {
    await page.route("https://wa.me/**", (route) => route.fulfill(WA_PAGE));
    await page.goto("/whatsapp");
    await page.waitForURL(WHATSAPP);
  });
});

test.describe("/llamar", () => {
  test("CR-7.a shows the display number linked to the tel: href", async ({
    page,
  }) => {
    await page.goto("/llamar");
    await expect(page.getByRole("status")).toHaveText("Llamando…");
    await expect(
      page.getByRole("link", { name: `Si no se abre, llama al ${contact.phone.display}` }),
    ).toHaveAttribute("href", TEL);
  });

  test("CR-3.f navigates to the tel: target after load plus the delay", async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page);
    const requested: string[] = [];
    cdp.on("Page.frameRequestedNavigation", ({ url }) => requested.push(url));
    await cdp.send("Page.enable");
    await page.goto("/llamar");
    expect(requested).not.toContain(TEL);
    await expect.poll(() => requested, { timeout: 5000 }).toContain(TEL);
  });
});
