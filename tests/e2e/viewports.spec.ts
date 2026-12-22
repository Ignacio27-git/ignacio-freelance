import { expect, test } from "@playwright/test";
import { settleAnimations } from "./support/motion";
import {
  DOCK,
  expectDockMatchesLayout,
  expectDockSettled,
  expectDockState,
  recordDockStates,
  recordedDockStates,
  scrollButtonToFraction,
  scrollSectionToCenter,
  scrollToEnd,
  scrollToMid,
  settleScroll,
  FINAL_CTA,
} from "./support/dock";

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

const DOCK_CARD = `${DOCK} [data-surface="card"]`;
const PAGES = ["/", "/aviso-legal", "/politica-privacidad"] as const;

test.skip(({ isMobile }) => !isMobile, "the matrix runs in the mobile project");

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

    test("VM-2 the dock is visible and pinned to the bottom in every dock-visible scroll state", async ({
      page,
    }) => {
      await page.goto("/");
      for (const section of ["projects-title", "process-title"]) {
        await scrollSectionToCenter(page, section);
        await expectDockState(page, "visible");
        await expectDockSettled(page);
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

    test("VM-3 tabbing never hides the focused element behind the dock while it is visible", async ({
      page,
    }) => {
      await page.goto("/");
      let dockFocusedWhileHidden = false;
      for (let i = 0; i < 8; i += 1) {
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
              dockState: document.querySelector(dock)!.getAttribute("data-dock-state"),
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
        if (!state) break;
        expect(state.focusVisible, `${state.label} :focus-visible`).toBe(true);
        expect(state.outlineStyle, `${state.label} outline style`).not.toBe("none");
        expect(state.outlineWidth, `${state.label} outline width`).toBeGreaterThan(0);
        expect(state.rectBottom, `${state.label} stays inside the viewport`).toBeGreaterThan(0);
        if (state.inDock) {
          if (state.dockState !== "visible") dockFocusedWhileHidden = true;
        } else if (state.dockState === "visible") {
          // WCAG 2.4.11: not even partially under the visible dock.
          expect(state.rectBottom, `${state.label} above the dock`).toBeLessThanOrEqual(
            state.dockTop + 0.5,
          );
        }
      }
      expect(dockFocusedWhileHidden, "a hidden dock is never focused").toBe(false);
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

    test("HO-2b.a keeps the state in line with the layout across a rotation", async ({
      page,
    }) => {
      await page.goto("/");
      const offsets = [0.3, 0.7];
      for (const size of [
        { width: height, height: width },
        { width, height },
      ]) {
        await page.setViewportSize(size);
        await settleAnimations(page);
        for (const fraction of offsets) {
          await scrollButtonToFraction(page, FINAL_CTA, fraction, "bottom");
          await expectDockState(page, fraction > 0.5 ? "hidden" : "visible");
        }
        await scrollToMid(page);
        await expectDockState(page, "visible");
        await scrollToEnd(page);
        await expectDockMatchesLayout(page);
      }
    });

    test("HO-2b.b a resize that keeps the dock height does not flicker", async ({
      page,
    }) => {
      await recordDockStates(page);
      await page.goto("/");
      await scrollToMid(page);
      await expectDockState(page, "visible");

      await page.setViewportSize({ width: width + 10, height });
      await page.setViewportSize({ width, height });
      await expectDockState(page, "visible");
      const states = await recordedDockStates(page);
      expect(states.at(-1)).toBe("visible");
      expect(states.slice(states.lastIndexOf("visible"))).toEqual(["visible"]);
    });
  });
}
