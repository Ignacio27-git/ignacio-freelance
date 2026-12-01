import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONTACT_REDIRECT_DELAY_MS,
  scheduleRedirectAfterLoad,
} from "@/components/contact/schedule-redirect";

const TARGET = "https://wa.me/34600000000";

function setReadyState(state: DocumentReadyState) {
  vi.spyOn(document, "readyState", "get").mockReturnValue(state);
}

describe("scheduleRedirectAfterLoad", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("CR-3 defaults the delay to 1500 ms", () => {
    expect(CONTACT_REDIRECT_DELAY_MS).toBe(1500);
  });

  it("CR-3.d starts the delay at once when the document is complete", () => {
    setReadyState("complete");
    const navigate = vi.fn();
    scheduleRedirectAfterLoad({ target: TARGET, navigate });
    vi.advanceTimersByTime(1499);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(TARGET);
  });

  it("CR-3.c never navigates before load fires", () => {
    setReadyState("loading");
    const navigate = vi.fn();
    scheduleRedirectAfterLoad({ target: TARGET, navigate });
    vi.advanceTimersByTime(60_000);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("CR-3.a/b waits for load, then exactly the delay", () => {
    setReadyState("loading");
    const navigate = vi.fn();
    scheduleRedirectAfterLoad({ target: TARGET, navigate });
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1499);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(TARGET);
  });

  it("honours a custom delay", () => {
    setReadyState("complete");
    const navigate = vi.fn();
    scheduleRedirectAfterLoad({ target: TARGET, navigate, delayMs: 200 });
    vi.advanceTimersByTime(199);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("CR-3.e disposing before load removes the listener", () => {
    setReadyState("loading");
    const navigate = vi.fn();
    const dispose = scheduleRedirectAfterLoad({ target: TARGET, navigate });
    dispose();
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(5000);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("CR-3.e disposing after load clears the timer", () => {
    setReadyState("loading");
    const navigate = vi.fn();
    const dispose = scheduleRedirectAfterLoad({ target: TARGET, navigate });
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1000);
    dispose();
    vi.advanceTimersByTime(5000);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("CR-3.e disposing a complete-state schedule clears the timer", () => {
    setReadyState("complete");
    const navigate = vi.fn();
    const dispose = scheduleRedirectAfterLoad({ target: TARGET, navigate });
    dispose();
    vi.advanceTimersByTime(5000);
    expect(navigate).not.toHaveBeenCalled();
  });
});
