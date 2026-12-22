import { act, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DockHandoff } from "@/components/dock/DockHandoff";
import { observeDockHandoff } from "@/components/dock/observe-handoff";

vi.mock("@/components/dock/observe-handoff", () => ({
  HANDOFF_SELECTOR: "[data-dock-handoff]",
  observeDockHandoff: vi.fn(),
}));

const observe = vi.mocked(observeDockHandoff);

function lastOnChange() {
  return observe.mock.calls.at(-1)![0].onChange;
}

describe("DockHandoff", () => {
  beforeEach(() => {
    observe.mockReset();
    observe.mockReturnValue(() => {});
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("HO-3.b ships pending in the static HTML, with no inert", () => {
    const html = renderToStaticMarkup(
      <DockHandoff>
        <a href="/x">go</a>
      </DockHandoff>,
    );
    expect(html).toContain('data-dock-state="pending"');
    expect(html).toContain('data-testid="whatsapp-dock"');
    expect(html).not.toContain("inert");
    expect(html).toContain('<a href="/x">go</a>');
  });

  it("renders the children inside the fixed, desktop-hidden wrapper", () => {
    render(
      <DockHandoff>
        <a href="/x">go</a>
      </DockHandoff>,
    );
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper).toHaveClass("fixed", "desktop:hidden");
    expect(wrapper).toContainElement(screen.getByRole("link", { hidden: true }));
  });

  it("FCB-1 stacks the buttons at the bottom-right, content-sized and tap-through", () => {
    render(<DockHandoff>x</DockHandoff>);
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper).toHaveClass(
      "right-4",
      "bottom-0",
      "pb-4",
      "flex",
      "flex-col",
      "gap-3",
      "pointer-events-none",
    );
    expect(wrapper.className).not.toMatch(/(^|\s)inset-x-0/);
    expect(wrapper.className).not.toMatch(/(^|\s)px-/);
  });

  it("FCB-1.c offsets right and bottom by the safe-area insets with a 0px fallback", () => {
    render(<DockHandoff>x</DockHandoff>);
    const { className } = screen.getByTestId("whatsapp-dock");
    expect(className).toContain("right-[calc(16px+env(safe-area-inset-right,0px))]");
    expect(className).toContain("pb-[calc(16px+env(safe-area-inset-bottom,0px))]");
  });

  it("observes the marked card CTAs and the wrapper", () => {
    document.body.innerHTML =
      '<a data-dock-handoff href="#a">a</a><a href="#b">b</a><a data-dock-handoff href="#c">c</a>';
    render(<DockHandoff>x</DockHandoff>);
    const call = observe.mock.calls[0]![0];
    expect(call.dock).toBe(screen.getByTestId("whatsapp-dock"));
    expect(call.targets.map((el) => el.getAttribute("href"))).toEqual([
      "#a",
      "#c",
    ]);
  });

  it("is visible and not inert when no card CTA is on screen", () => {
    render(<DockHandoff>x</DockHandoff>);
    act(() => lastOnChange()(false));
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper).toHaveAttribute("data-dock-state", "visible");
    expect(wrapper).not.toHaveAttribute("inert");
  });

  it("is hidden and inert while a card CTA is on screen", () => {
    render(<DockHandoff>x</DockHandoff>);
    act(() => lastOnChange()(true));
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper).toHaveAttribute("data-dock-state", "hidden");
    expect(wrapper).toHaveAttribute("inert");
  });

  it("HO-5 removes inert again when the dock returns", () => {
    render(<DockHandoff>x</DockHandoff>);
    act(() => lastOnChange()(true));
    act(() => lastOnChange()(false));
    const wrapper = screen.getByTestId("whatsapp-dock");
    expect(wrapper).toHaveAttribute("data-dock-state", "visible");
    expect(wrapper).not.toHaveAttribute("inert");
  });

  it("HO-6 transitions only opacity, translate and visibility", () => {
    render(<DockHandoff>x</DockHandoff>);
    const { className } = screen.getByTestId("whatsapp-dock");
    expect(className).toContain("transition-[opacity,translate,visibility]");
    expect(className).toContain("duration-350");
    expect(className).toContain("ease-[ease-out]");
    expect(className).not.toContain("ease-out-expo");
    expect(className).not.toMatch(/transition-all|delay-/);
  });

  it("disposes the observers on unmount", () => {
    const dispose = vi.fn();
    observe.mockReturnValue(dispose);
    const { unmount } = render(<DockHandoff>x</DockHandoff>);
    expect(dispose).not.toHaveBeenCalled();
    unmount();
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
