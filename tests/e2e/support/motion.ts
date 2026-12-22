import type { Page } from "@playwright/test";

/**
 * Waits for every running animation and transition to finish.
 *
 * Specs default to `reducedMotion: 'reduce'`, where the global rule shortens
 * every transition to 0.01ms instead of removing it (transition-property is
 * `all`). A layout change (root font size, viewport rotation) therefore still
 * starts a transition, and geometry read in the same frame is the old value.
 * Await it before measuring.
 */
export async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );
    await Promise.all(
      document.getAnimations().map((animation) =>
        animation.finished.then(
          () => undefined,
          () => undefined,
        ),
      ),
    );
  });
}
