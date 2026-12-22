import { expect, test } from "@playwright/test";
import { settleAnimations } from "./support/motion";
import {
  DOCK,
  DOCK_CALL,
  DOCK_WHATSAPP,
  expectDockMatchesLayout,
  expectDockSettled,
  expectDockState,
  scrollSectionToCenter,
  scrollToEnd,
  scrollToMid,
  settleScroll,
  FINAL_CARD,
  HERO_CARD,
  scrollTopOfTo,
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

    test("VM-2 the dock buttons are visible, 16px from the right and bottom edges in every dock-visible scroll state", async ({
      page,
    }) => {
      await page.goto("/");
      for (const section of ["projects-title", "process-title"]) {
        await scrollSectionToCenter(page, section);
        await expectDockState(page, "visible");
        await expectDockSettled(page);
        const geometry = await page.evaluate(
          ({ dock, call, whatsapp }) => {
            const wrapper = document.querySelector(dock)!;
            const rect = wrapper.getBoundingClientRect();
            const callRect = document.querySelector(call)!.getBoundingClientRect();
            const waRect = document.querySelector(whatsapp)!.getBoundingClientRect();
            return {
              bottom: rect.bottom,
              top: rect.top,
              innerHeight: window.innerHeight,
              innerWidth: window.innerWidth,
              paddingBottom: parseFloat(getComputedStyle(wrapper).paddingBottom),
              callRight: callRect.right,
              waRight: waRect.right,
              waBottom: waRect.bottom,
              gap: waRect.top - callRect.bottom,
            };
          },
          { dock: DOCK, call: DOCK_CALL, whatsapp: DOCK_WHATSAPP },
        );
        await expect(page.locator(DOCK)).toBeVisible();
        expect(Math.abs(geometry.bottom - geometry.innerHeight)).toBeLessThanOrEqual(1);
        expect(geometry.top).toBeGreaterThanOrEqual(0);
        // 16px resting padding; env(safe-area-inset-bottom) only adds to it.
        expect(geometry.paddingBottom).toBeGreaterThanOrEqual(16);
        // No safe area in the emulation: exactly 16px from the right edge.
        expect(geometry.innerWidth - geometry.callRight).toBeCloseTo(16, 0);
        expect(geometry.innerWidth - geometry.waRight).toBeCloseTo(16, 0);
        expect(geometry.innerHeight - geometry.waBottom).toBeCloseTo(16, 0);
        expect(geometry.gap).toBeCloseTo(12, 0);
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
          ({ dock, call, whatsapp }) => {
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
              rectLeft: rect.left,
              rectRight: rect.right,
              buttons: [call, whatsapp].map((selector) => {
                const b = document.querySelector(selector)!.getBoundingClientRect();
                return { top: b.top, bottom: b.bottom, left: b.left, right: b.right };
              }),
              innerHeight: window.innerHeight,
            };
          },
          { dock: DOCK, call: DOCK_CALL, whatsapp: DOCK_WHATSAPP },
        );
        if (!state) break;
        expect(state.focusVisible, `${state.label} :focus-visible`).toBe(true);
        expect(state.outlineStyle, `${state.label} outline style`).not.toBe("none");
        expect(state.outlineWidth, `${state.label} outline width`).toBeGreaterThan(0);
        expect(state.rectBottom, `${state.label} stays inside the viewport`).toBeGreaterThan(0);
        if (state.inDock) {
          if (state.dockState !== "visible") dockFocusedWhileHidden = true;
        } else if (state.dockState === "visible") {
          // WCAG 2.4.11: not even partially under either visible dock button.
          for (const b of state.buttons) {
            const overlaps =
              state.rectBottom > b.top + 0.5 &&
              state.rectTop < b.bottom - 0.5 &&
              state.rectRight > b.left + 0.5 &&
              state.rectLeft < b.right - 0.5;
            expect(overlaps, `${state.label} not under a dock button`).toBe(false);
          }
        }
      }
      expect(dockFocusedWhileHidden, "a hidden dock is never focused").toBe(false);
    });

    test("VM-4 every visible link and button is at least 24x24, CTAs keep 44px and the dock buttons 56px", async ({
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

      const heights = await page.evaluate(
        ({ call, whatsapp: dockWhatsapp }) => {
          const links = [...document.querySelectorAll<HTMLAnchorElement>("a")];
          const whatsapp = links.filter((a) => a.getAttribute("href") === "/whatsapp");
          const size = (selector: string) => {
            const r = document.querySelector(selector)!.getBoundingClientRect();
            return [r.width, r.height];
          };
          return {
            count: whatsapp.length,
            call: size(call),
            dock: size(dockWhatsapp),
            all: whatsapp.map((a) => a.getBoundingClientRect().height),
          };
        },
        { call: DOCK_CALL, whatsapp: DOCK_WHATSAPP },
      );
      expect(heights.count).toBe(3);
      expect(heights.dock).toEqual([56, 56]);
      expect(heights.call).toEqual([56, 56]);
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
      for (const size of [
        { width: height, height: width },
        { width, height },
      ]) {
        await page.setViewportSize(size);
        await settleAnimations(page);
        await scrollTopOfTo(page, FINAL_CARD, size.height - 4);
        await expectDockState(page, "hidden");
        await scrollTopOfTo(page, FINAL_CARD, size.height + 4);
        await expectDockState(page, "visible");
        await scrollToMid(page);
        await expectDockState(page, "visible");
        await scrollToEnd(page);
        await expectDockMatchesLayout(page);
      }
    });

    // HO-2b.b (a resize that keeps the dock height must not rebuild the
    // observer) is gone: the observer no longer depends on the dock height.

    test("HO-1.i the buttons are hidden at load, visible past the hero card, hidden when the final card enters, and the page end is reported", async ({
      page,
    }) => {
      await page.goto("/");
      await expectDockState(page, "hidden");

      const heroHeight = (await page.locator(HERO_CARD).boundingBox())!.height;
      await scrollTopOfTo(page, HERO_CARD, -heroHeight - 4);
      await expectDockState(page, "visible");

      await scrollTopOfTo(page, FINAL_CARD, height - 4);
      await expectDockState(page, "hidden");

      await scrollToEnd(page);
      const end = await page.locator(FINAL_CARD).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, innerHeight: window.innerHeight };
      });
      // Recorded for the report: is the final card still on screen at the end?
      test.info().annotations.push({ type: "end-of-page", description: JSON.stringify(end) });
      expect(end.bottom).toBeGreaterThan(0);
      expect(end.top).toBeLessThan(end.innerHeight);
      await expectDockState(page, "hidden");
    });
  });
}
