export const CONTACT_REDIRECT_DELAY_MS = 1500;

type ScheduleOptions = {
  target: string;
  delayMs?: number;
  /** `Location.replace` cannot be spied on, so the navigation is injectable. */
  navigate?: (url: string) => void;
  win?: Window;
};

// Waits for `load` (the analytics beacon needs it), then `delayMs`, then
// replaces the current history entry. Returns a disposer.
export function scheduleRedirectAfterLoad({
  target,
  delayMs = CONTACT_REDIRECT_DELAY_MS,
  navigate = (url) => window.location.replace(url),
  win = window,
}: ScheduleOptions): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    timer = setTimeout(() => navigate(target), delayMs);
  };

  // Hydration often runs after `load`, so the event may already have fired.
  if (win.document.readyState === "complete") {
    start();
    return () => clearTimeout(timer);
  }

  win.addEventListener("load", start, { once: true });
  return () => {
    win.removeEventListener("load", start);
    clearTimeout(timer);
  };
}
