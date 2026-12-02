import { expect, test, type Page } from "@playwright/test";

// Viewport matrix (launch-qa LQ-2): mobile project only, since the matrix sets
// its own sizes and the desktop project has no dock.
const MATRIX = [
  { name: "320x568", width: 320, height: 568 },
  { name: "360x740", width: 360, height: 740 },
  { name: "375x667", width: 375, height: 667 },
  { name: "390x844", width: 390, height: 844 },
  { name: "412x915", width: 412, height: 915 },
  { name: "landscape 915x412", width: 915, height: 412 },
] as const;

const DOCK = '[data-testid="whatsapp-dock"]';
const DOCK_CARD = `${DOCK} [data-surface="card"]`;
const PAGES = ["/", "/aviso-legal", "/politica-privacidad"] as const;

test.skip(({ isMobile }) => !isMobile, "the matrix runs in the mobile project");

/** Waits until the scroll position stops changing (focus scrolling can be smooth). */
async function settleScroll(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = -1;
        let stable = 0;
        const tick = () => {
          stable = window.scrollY === last ? stable + 1 : 0;
          last = window.scrollY;
          if (stable >= 5) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

async function scrollToEnd(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
}

for (const { name, width, height } of MATRIX) {
  test.describe(`viewport ${name}`, () => {
    test.use({ viewport: { width, height } });

    for (const path of PAGES) {
      test(`VM-1 ${path} has no horizontal overflow, at top and bottom`, async ({
        page,
      }) => {
        await page.goto(path);
        const overflow = () =>
          page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
        expect(await overflow()).toBeLessThanOrEqual(0);
        await scrollToEnd(page);
        expect(await overflow()).toBeLessThanOrEqual(0);
      });
    }

    test("VM-2 the dock is visible and pinned to the bottom, also after scrolling", async ({
      page,
    }) => {
      await page.goto("/");
      for (const scrolled of [false, true]) {
        if (scrolled) await scrollToEnd(page);
        const geometry = await page.evaluate((dock) => {
          const el = document.querySelector(dock)!;
          const rect = el.getBoundingClientRect();
          return {
            bottom: rect.bottom,
            top: rect.top,
            innerHeight: window.innerHeight,
            paddingBottom: parseFloat(getComputedStyle(el).paddingBottom),
          };
        }, DOCK);
        await expect(page.locator(DOCK)).toBeVisible();
        expect(Math.abs(geometry.bottom - geometry.innerHeight)).toBeLessThanOrEqual(1);
        expect(geometry.top).toBeGreaterThanOrEqual(0);
        // 12px resting padding; env(safe-area-inset-bottom) only adds to it.
        expect(geometry.paddingBottom).toBeGreaterThanOrEqual(12);
      }
    });

    test("VM-3 tabbing to the dock never hides the focused element behind it", async ({
      page,
    }) => {
      await page.goto("/");
      let reachedDock = false;
      for (let i = 0; i < 40 && !reachedDock; i += 1) {
        await page.keyboard.press("Tab");
        await settleScroll(page);
        const state = await page.evaluate(
          ({ dock, card }) => {
            const el = document.activeElement as HTMLElement | null;
            if (!el || el === document.body) return null;
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return {
              label: `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`,
              inDock: Boolean(el.closest(dock)),
              focusVisible: el.matches(":focus-visible"),
              outlineWidth: parseFloat(style.outlineWidth),
              outlineStyle: style.outlineStyle,
              rectTop: rect.top,
              rectBottom: rect.bottom,
              dockTop: document.querySelector(card)!.getBoundingClientRect().top,
              innerHeight: window.innerHeight,
            };
          },
          { dock: DOCK, card: DOCK_CARD },
        );
        expect(state, `focus after Tab ${i + 1}`).not.toBeNull();
        const s = state!;
        expect(s.focusVisible, `${s.label} :focus-visible`).toBe(true);
        expect(s.outlineStyle, `${s.label} outline style`).not.toBe("none");
        expect(s.outlineWidth, `${s.label} outline width`).toBeGreaterThan(0);
        expect(s.rectBottom, `${s.label} stays inside the viewport`).toBeGreaterThan(0);
        if (s.inDock) {
          reachedDock = true;
        } else {
          // WCAG 2.4.11: not even partially under the dock.
          expect(s.rectBottom, `${s.label} above the dock`).toBeLessThanOrEqual(
            s.dockTop + 0.5,
          );
        }
      }
      expect(reachedDock, "tab order reaches the dock").toBe(true);
    });

    test("VM-4 every visible link and button is at least 24x24 and CTAs keep 44px", async ({
      page,
    }) => {
      await page.goto("/");
      const small = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll("a, button")) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.width < 24 || r.height < 24) {
            out.push(
              `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${r.width}x${r.height}`,
            );
          }
        }
        return out;
      });
      expect(small, "targets under 24x24").toEqual([]);

      const heights = await page.evaluate((dock) => {
        const links = [...document.querySelectorAll<HTMLAnchorElement>("a")];
        const whatsapp = links.filter((a) => a.getAttribute("href") === "/whatsapp");
        return {
          count: whatsapp.length,
          dock: links
            .find((a) => a.closest(dock))
            ?.getBoundingClientRect().height,
          all: whatsapp.map((a) => a.getBoundingClientRect().height),
        };
      }, DOCK);
      expect(heights.count).toBe(3);
      expect(heights.dock).toBeGreaterThanOrEqual(44);
      for (const h of heights.all) expect(h).toBeGreaterThanOrEqual(44);
    });

    test("VM-5 no text container clips or overflows its content", async ({
      page,
    }) => {
      await page.goto("/");
      const clipped = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll<HTMLElement>(
          "h1, h2, h3, p, li, a, button, span, dt, dd, time",
        )) {
          if (el.closest(".sr-only") || el.classList.contains("sr-only")) continue;
          if (el.clientWidth === 0) continue;
          if (el.scrollWidth > el.clientWidth) {
            out.push(
              `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${el.scrollWidth}>${el.clientWidth}`,
            );
          }
        }
        return out;
      });
      expect(clipped, "elements wider than their box").toEqual([]);
    });
  });
}
