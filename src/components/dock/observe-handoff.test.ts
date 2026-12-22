import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from "vitest";
import {
  HANDOFF_SELECTOR,
  observeDockHandoff,
} from "@/components/dock/observe-handoff";

type IoRecord = {
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element[];
  disconnect: Mock<() => void>;
};

let ios: IoRecord[];

beforeEach(() => {
  ios = [];
  class FakeIo {
    record: IoRecord;
    constructor(
      callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      this.record = { callback, options, observed: [], disconnect: vi.fn() };
      ios.push(this.record);
    }
    observe(el: Element) {
      this.record.observed.push(el);
    }
    disconnect() {
      this.record.disconnect();
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeIo);
  // The new rule never measures the dock: a ResizeObserver must not be needed.
  vi.stubGlobal("ResizeObserver", undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function makeTargets(count: number) {
  return Array.from({ length: count }, () => document.createElement("article"));
}

function entry(target: Element, isIntersecting: boolean, ratio = 1) {
  return {
    target,
    intersectionRatio: ratio,
    isIntersecting,
  } as IntersectionObserverEntry;
}

function fireIo(entries: IntersectionObserverEntry[]) {
  ios[0]!.callback(entries, {} as IntersectionObserver);
}

describe("HANDOFF_SELECTOR", () => {
  it("targets the data attribute set on the cards", () => {
    expect(HANDOFF_SELECTOR).toBe("[data-dock-handoff]");
  });
});

describe("observeDockHandoff", () => {
  it("HO-1b observes the cards against the plain viewport: no rootMargin, threshold 0", () => {
    const targets = makeTargets(2);
    observeDockHandoff({ targets, onChange: vi.fn() });
    expect(ios).toHaveLength(1);
    expect(ios[0]!.options).toEqual({ threshold: 0 });
    expect(ios[0]!.options).not.toHaveProperty("rootMargin");
    expect(ios[0]!.observed).toEqual(targets);
  });

  it("HO-1.g any intersecting part counts, whatever the ratio", () => {
    const [a] = makeTargets(1);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!], onChange });

    fireIo([entry(a!, true, 0.01)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo([entry(a!, true, 1)]);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("HO-1.h an entry that is not intersecting is off screen", () => {
    const [a] = makeTargets(1);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!], onChange });
    fireIo([entry(a!, true)]);
    fireIo([entry(a!, false, 0)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("tracks any of N targets", () => {
    const [a, b] = makeTargets(2);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!, b!], onChange });

    fireIo([entry(a!, true), entry(b!, false, 0)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo([entry(b!, true)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo([entry(a!, false, 0)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo([entry(b!, false, 0)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("HO-2b never rebuilds the observer as cards enter and leave", () => {
    const [a] = makeTargets(1);
    observeDockHandoff({ targets: [a!], onChange: vi.fn() });
    fireIo([entry(a!, true)]);
    fireIo([entry(a!, false, 0)]);
    expect(ios).toHaveLength(1);
    expect(ios[0]!.disconnect).not.toHaveBeenCalled();
  });

  it("fails open (nothing on screen, so the dock shows) when there are no targets", () => {
    const onChange = vi.fn();
    const dispose = observeDockHandoff({ targets: [], onChange });
    expect(onChange).toHaveBeenCalledWith(false);
    expect(ios).toHaveLength(0);
    expect(() => dispose()).not.toThrow();
  });

  it("fails open when the browser lacks IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const onChange = vi.fn();
    const dispose = observeDockHandoff({
      targets: makeTargets(1),
     
      onChange,
    });
    expect(onChange).toHaveBeenCalledWith(false);
    expect(() => dispose()).not.toThrow();
  });

  it("dispose disconnects the IO exactly once", () => {
    const dispose = observeDockHandoff({
      targets: makeTargets(1),
     
      onChange: vi.fn(),
    });
    dispose();
    expect(ios[0]!.disconnect).toHaveBeenCalledTimes(1);
  });
});
