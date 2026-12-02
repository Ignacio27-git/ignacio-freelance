export const HANDOFF_SELECTOR = "[data-dock-handoff]";

// A card CTA counts as "on screen" once at least half of it is visible above
// the dock's top edge (HO-1b).
const ON_SCREEN_RATIO = 0.5;

type HandoffOptions = {
  targets: Element[];
  dock: HTMLElement;
  onChange: (anyOnScreen: boolean) => void;
};

// Reports whether any card CTA is on screen above the dock. The dock height
// is re-measured with a ResizeObserver: whenever it changes, the
// IntersectionObserver is rebuilt with the new bottom rootMargin so the
// viewport's bottom edge always equals the dock's top edge (HO-2b). Returns a
// disposer.
export function observeDockHandoff({
  targets,
  dock,
  onChange,
}: HandoffOptions): () => void {
  // Never lose the CTA: with nothing to hand off to, or no observer support,
  // the dock stays visible.
  if (
    targets.length === 0 ||
    typeof IntersectionObserver === "undefined" ||
    typeof ResizeObserver === "undefined"
  ) {
    onChange(false);
    return () => {};
  }

  const onScreen = new Map<Element, boolean>();
  let io: IntersectionObserver | undefined;
  let height: number | undefined;

  const createIo = (nextHeight: number) => {
    io?.disconnect();
    onScreen.clear();
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          onScreen.set(
            entry.target,
            entry.isIntersecting && entry.intersectionRatio >= ON_SCREEN_RATIO,
          );
        }
        onChange([...onScreen.values()].some(Boolean));
      },
      { rootMargin: `0px 0px -${nextHeight}px 0px`, threshold: [ON_SCREEN_RATIO] },
    );
    for (const target of targets) io.observe(target);
  };

  const ro = new ResizeObserver(() => {
    const measured = Math.round(dock.offsetHeight);
    if (measured === height) return;
    height = measured;
    createIo(measured);
  });
  // Border box: the safe-area inset is padding, which the default content box
  // would ignore.
  ro.observe(dock, { box: "border-box" });

  return () => {
    ro.disconnect();
    io?.disconnect();
  };
}
