import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const CTA = "Escríbeme por WhatsApp";
const DOCK = '[data-testid="whatsapp-dock"]';

const builtHtml = () => readFileSync("out/index.html", "utf8");

async function boxOf(page: Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`No box for ${selector}`);
  return box;
}

const dockLink = (page: Page) => page.locator(`${DOCK} a`);

/** Presses Tab until `isTarget` holds for the active element. */
async function tabUntil(page: Page, isTarget: string, max = 10) {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press("Tab");
    const hit = await page.evaluate(
      (selector) => document.activeElement?.matches(selector) ?? false,
      isTarget,
    );
    if (hit) return;
  }
  throw new Error(`Never focused ${isTarget}`);
}

test.describe("home page", () => {
  test("declares Spanish as the document language", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("HS-7.a shows the name and both CTAs by attribute only", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Ignacio Jiménez" }),
    ).toBeVisible();
    const hero = page.locator('article[data-surface="card"]');
    const whatsapp = hero.getByRole("link", { name: CTA });
    await expect(whatsapp).toHaveAttribute("href", "/whatsapp");
    expect(await whatsapp.getAttribute("rel")).toBe("noopener");
    await expect(hero.getByRole("link", { name: "Llamar ahora" })).toHaveAttribute(
      "href",
      "/llamar",
    );
  });

  test("HS-4.d and LV-1.b ship the built head metadata", () => {
    const html = builtHtml();
    expect(html).toMatch(/<meta name="format-detection" content="telephone=no"/);
    expect(html).toMatch(/<meta name="viewport"[^>]*viewport-fit=cover/);
  });
});

test.describe("mobile dock", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024);

  test("MD-2.b stays pinned to the viewport bottom, also after scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(dockLink(page)).toBeVisible();

    const pinned = async () => {
      const wrapper = await boxOf(page, DOCK);
      const height = await page.evaluate(() => window.innerHeight);
      expect(Math.abs(wrapper.y + wrapper.height - height)).toBeLessThanOrEqual(1);
      return boxOf(page, `${DOCK} a`);
    };

    const before = await pinned();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(dockLink(page)).toBeVisible();
    expect(await pinned()).toEqual(before);
  });

  test("MD-3.b shows a focus ring on the dock link", async ({ page }) => {
    await page.goto("/");
    await tabUntil(page, `${DOCK} a`);

    const link = dockLink(page);
    await expect(link).toBeFocused();
    expect(await link.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    const outline = await link.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        style: style.outlineStyle,
        width: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
    expect((await link.getAttribute("style")) ?? "").not.toContain("outline");
  });

  test("LV-2.b the last focusable before the dock is not covered by it", async ({
    page,
  }) => {
    await page.goto("/");
    await tabUntil(page, 'a[href="/llamar"]');

    const focus = await boxOf(page, 'a[href="/llamar"]');
    const dock = await boxOf(page, `${DOCK} a`);
    expect(focus.y + focus.height <= dock.y || focus.y >= dock.y + dock.height).toBe(
      true,
    );
  });

  test("LV-2.d content ends above the dock at the end of the page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const contentBottom = await page.evaluate((dock) => {
      let bottom = 0;
      for (const el of document.body.querySelectorAll("*")) {
        if (el.closest(dock)) continue;
        const hasText = [...el.childNodes].some(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
        );
        if (hasText) bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
      }
      return bottom;
    }, DOCK);
    const dock = await boxOf(page, `${DOCK} a`);
    expect(contentBottom).toBeLessThanOrEqual(dock.y);
  });
});

test.describe("desktop", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024);

  test("MD-2.c hides the dock and leaves one WhatsApp link", async ({ page }) => {
    await page.goto("/");

    await expect(dockLink(page)).toBeHidden();
    await expect(page.getByRole("link", { name: CTA })).toHaveCount(1);
  });

  test("MD-2.d shows the dock at 1023px and hides it at 1024px", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1023, height: 800 });
    await expect(dockLink(page)).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(dockLink(page)).toBeHidden();
    expect(
      await page.locator(DOCK).evaluate((el) => getComputedStyle(el).display),
    ).toBe("none");
  });

  test("LV-2.c reserves no dock clearance", async ({ page }) => {
    await page.goto("/");

    const padding = await page.evaluate(() => ({
      body: getComputedStyle(document.body).paddingBottom,
      scroll: getComputedStyle(document.documentElement).scrollPaddingBottom,
    }));
    expect(padding.body).toBe("0px");
    expect(["auto", "0px"]).toContain(padding.scroll);
  });

  test("HS-6.a focuses both hero links with a visible ring", async ({ page }) => {
    await page.goto("/");

    for (const href of ["/whatsapp", "/llamar"]) {
      await tabUntil(page, `article a[href="${href}"]`);
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          visible: el.matches(":focus-visible"),
          style: style.outlineStyle,
          width: Number.parseFloat(style.outlineWidth),
        };
      });
      expect(outline.visible).toBe(true);
      expect(outline.style).not.toBe("none");
      expect(outline.width).toBeGreaterThan(0);
    }
  });
});
