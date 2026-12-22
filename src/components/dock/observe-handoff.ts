export const HANDOFF_SELECTOR = "[data-dock-handoff]";

type HandoffOptions = {
  targets: Element[];
  onChange: (anyOnScreen: boolean) => void;
};

// Reports whether any card (the Hero business card, the final CTA card) has
// any part inside the viewport (HO-1b). The plain viewport is the root, with
// no rootMargin and threshold 0, so the rule depends neither on the stack
// height nor on the iOS safe-area inset that changes as Safari's toolbar
// expands and collapses (HO-2b). Returns a disposer.
export function observeDockHandoff({
  targets,
  onChange,
}: HandoffOptions): () => void {
  // Never lose the CTA: with nothing to hand off to, or no observer support,
  // the buttons stay visible.
  if (targets.length === 0 || typeof IntersectionObserver === "undefined") {
    onChange(false);
    return () => {};
  }

  const onScreen = new Map<Element, boolean>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      onChange([...onScreen.values()].some(Boolean));
    },
    { threshold: 0 },
  );
  for (const target of targets) io.observe(target);

  return () => io.disconnect();
}
