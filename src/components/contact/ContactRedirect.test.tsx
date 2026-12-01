import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContactRedirect } from "@/components/contact/ContactRedirect";
import { scheduleRedirectAfterLoad } from "@/components/contact/schedule-redirect";

vi.mock("@/components/contact/schedule-redirect", () => ({
  scheduleRedirectAfterLoad: vi.fn(),
}));

const schedule = vi.mocked(scheduleRedirectAfterLoad);

describe("ContactRedirect", () => {
  beforeEach(() => {
    schedule.mockReset();
  });

  it("schedules the redirect to the given target on mount", () => {
    schedule.mockReturnValue(() => {});
    render(<ContactRedirect target="tel:+34600000000" />);
    expect(schedule).toHaveBeenCalledTimes(1);
    expect(schedule).toHaveBeenCalledWith({
      target: "tel:+34600000000",
      delayMs: undefined,
    });
  });

  it("passes a custom delay through", () => {
    schedule.mockReturnValue(() => {});
    render(<ContactRedirect target="https://wa.me/1" delayMs={50} />);
    expect(schedule).toHaveBeenCalledWith({
      target: "https://wa.me/1",
      delayMs: 50,
    });
  });

  it("CR-3.e disposes the schedule on unmount", () => {
    const dispose = vi.fn();
    schedule.mockReturnValue(dispose);
    const { unmount } = render(<ContactRedirect target="https://wa.me/1" />);
    expect(dispose).not.toHaveBeenCalled();
    unmount();
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it("renders nothing", () => {
    schedule.mockReturnValue(() => {});
    const { container } = render(<ContactRedirect target="https://wa.me/1" />);
    expect(container).toBeEmptyDOMElement();
  });
});
