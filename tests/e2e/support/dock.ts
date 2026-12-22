import { expect, type Page } from "@playwright/test";

export const DOCK = '[data-testid="whatsapp-dock"]';
export const DOCK_WHATSAPP = `${DOCK} a[href="/whatsapp"]`;
export const DOCK_CALL = `${DOCK} a[href="/llamar"]`;
// The handoff marker sits on the two cards: the buttons hide while any part of
// either card is in the viewport.
export const HERO_CARD = 'article[data-surface="card"][data-dock-handoff]';
export const FINAL_CARD = 'section[aria-labelledby="final-cta-title"] [data-dock-handoff]';
export const HERO_CTA = `${HERO_CARD} a[href="/whatsapp"]`;
export const FINAL_CTA = `${FINAL_CARD} a[href="/whatsapp"]`;

export type DockState = "pending" | "hidden" | "visible";

/** Polls the island's state attribute (it flips after the observer callback). */
export async function expectDockState(page: Page, state: DockState) {
  await expect(page.locator(DOCK)).toHaveAttribute("data-dock-state", state);
}

/** Waits for the fade/slide to finish so geometry checks read the resting position. */
export async function expectDockSettled(page: Page) {
  await page
    .locator(DOCK)
    .evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
}

/** Instant scrolls: the page sets `scroll-behavior: smooth`. */
export async function scrollToEnd(page: Page) {
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
  );
}

export async function scrollToTop(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

/** Centres a section (by its heading id) so no card CTA is anywhere near. */
export async function scrollSectionToCenter(page: Page, titleId: string) {
  await page.evaluate((id) => {
    const section = document.querySelector(`section[aria-labelledby="${id}"]`)!;
    section.scrollIntoView({ block: "center", behavior: "instant" });
  }, titleId);
}

/** A scroll state with no card CTA on screen: the dock must be visible. */
export const scrollToMid = (page: Page) => scrollSectionToCenter(page, "projects-title");

/**
 * Top edge of the dock without trusting its transform: the viewport height
 * minus the wrapper's layout height (`offsetHeight` ignores `translate`). This is
 * also the top of the reserved body clearance (140px), so content must end
 * above it.
 */
export function dockTopOf(page: Page) {
  return page.evaluate(
    (dock) =>
      window.innerHeight - (document.querySelector<HTMLElement>(dock)!).offsetHeight,
    DOCK,
  );
}

/**
 * Scrolls so that `fraction` of the button is visible above the dock top
 * edge: `from: "bottom"` brings it in from under the dock, `from: "top"`
 * lets it leave through the top of the viewport.
 */
export async function scrollButtonToFraction(
  page: Page,
  selector: string,
  fraction: number,
  from: "bottom" | "top",
) {
  await page.evaluate(
    ({ selector, dock, fraction, from }) => {
      const button = document.querySelector(selector)!;
      const wrapper = document.querySelector<HTMLElement>(dock)!;
      const dockTop = window.innerHeight - wrapper.offsetHeight;
      const rect = button.getBoundingClientRect();
      const targetTop =
        from === "bottom" ? dockTop - fraction * rect.height : -(1 - fraction) * rect.height;
      window.scrollTo({ top: window.scrollY + rect.top - targetTop, behavior: "instant" });
    },
    { selector, dock: DOCK, fraction, from },
  );
}

/** Scrolls so the top edge of `selector` sits at `top` px from the viewport top. */
export async function scrollTopOfTo(page: Page, selector: string, top: number) {
  await page.evaluate(
    ({ selector, top }) => {
      const rect = document.querySelector(selector)!.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + rect.top - top, behavior: "instant" });
    },
    { selector, top },
  );
}

/** Visible pixels of each card inside the viewport, from layout (0 = off screen). */
export function cardOverlaps(page: Page) {
  return page.evaluate(
    ({ selectors }) =>
      selectors.map((selector) => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      }),
    { selectors: [HERO_CARD, FINAL_CARD] },
  );
}

/**
 * What the buttons should be right now, derived from layout only: hidden while
 * any part of a card is in the viewport. `null` when a card only touches a
 * viewport edge within `tolerance` px (the observer may be on either side).
 */
export async function expectedDockState(page: Page, tolerance = 2) {
  const overlaps = await cardOverlaps(page);
  if (overlaps.some((px) => Math.abs(px) < tolerance)) return null;
  return overlaps.some((px) => px > 0) ? "hidden" : "visible";
}

/** Asserts the island agrees with the layout oracle (skips ambiguous frames). */
export async function expectDockMatchesLayout(page: Page) {
  const expected = await expectedDockState(page);
  if (expected) await expectDockState(page, expected);
  return expected;
}

/** Waits until the scroll position stops changing (focus scrolling can be smooth). */
export async function settleScroll(page: Page) {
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

/**
 * WhatsApp links a visitor can actually see and use: inside the viewport, not
 * visibility-hidden and not inert.
 */
export function usableWhatsAppLinks(page: Page) {
  return page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>('a[href="/whatsapp"]')].filter((el) => {
        const rect = el.getBoundingClientRect();
        const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
        return (
          inViewport && getComputedStyle(el).visibility === "visible" && !el.closest("[inert]")
        );
      }).length,
  );
}

/**
 * Records every distinct `data-dock-state` value the dock takes from the very
 * first document, so a wrong intermediate state cannot slip between polls.
 * Call before `goto`; read with `recordedDockStates`.
 */
export async function recordDockStates(page: Page) {
  await page.addInitScript((dock) => {
    const seen: string[] = [];
    (window as unknown as { __dockStates: string[] }).__dockStates = seen;
    const sample = () => {
      const state = document.querySelector(dock)?.getAttribute("data-dock-state");
      if (state && seen.at(-1) !== state) seen.push(state);
    };
    new MutationObserver(sample).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-dock-state"],
    });
  }, DOCK);
}

export function recordedDockStates(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __dockStates: string[] }).__dockStates,
  );
}
