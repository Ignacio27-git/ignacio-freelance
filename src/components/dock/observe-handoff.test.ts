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
type RoRecord = {
  callback: ResizeObserverCallback;
  observed: Element[];
  observeOptions: ResizeObserverOptions[];
  disconnect: Mock<() => void>;
};

let ios: IoRecord[];
let ros: RoRecord[];

beforeEach(() => {
  ios = [];
  ros = [];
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
  class FakeRo {
    record: RoRecord;
    constructor(callback: ResizeObserverCallback) {
      this.record = {
        callback,
        observed: [],
        observeOptions: [],
        disconnect: vi.fn(),
      };
      ros.push(this.record);
    }
    observe(el: Element, options?: ResizeObserverOptions) {
      this.record.observed.push(el);
      this.record.observeOptions.push(options ?? {});
    }
    disconnect() {
      this.record.disconnect();
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeIo);
  vi.stubGlobal("ResizeObserver", FakeRo);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function makeDock(height: number) {
  const dock = document.createElement("div");
  let current = height;
  Object.defineProperty(dock, "offsetHeight", {
    get: () => current,
    configurable: true,
  });
  return {
    dock,
    setHeight: (next: number) => {
      current = next;
    },
  };
}

function makeTargets(count: number) {
  return Array.from({ length: count }, () => document.createElement("a"));
}

function fireResize() {
  ros[0]!.callback([], {} as ResizeObserver);
}

function entry(target: Element, ratio: number, isIntersecting = true) {
  return {
    target,
    intersectionRatio: ratio,
    isIntersecting,
  } as IntersectionObserverEntry;
}

function fireIo(index: number, entries: IntersectionObserverEntry[]) {
  ios[index]!.callback(entries, {} as IntersectionObserver);
}

describe("HANDOFF_SELECTOR", () => {
  it("targets the data attribute set on the card CTAs", () => {
    expect(HANDOFF_SELECTOR).toBe("[data-dock-handoff]");
  });
});

describe("observeDockHandoff", () => {
  it("HO-1b observes the targets with a bottom rootMargin of the dock height and threshold 0.5", () => {
    const { dock } = makeDock(96);
    const targets = makeTargets(2);
    observeDockHandoff({ targets, dock, onChange: vi.fn() });
    expect(ros[0]!.observed).toEqual([dock]);
    expect(ios).toHaveLength(0);

    fireResize();

    expect(ios).toHaveLength(1);
    expect(ios[0]!.options).toEqual({
      rootMargin: "0px 0px -96px 0px",
      threshold: [0.5],
    });
    expect(ios[0]!.observed).toEqual(targets);
  });

  it("HO-2b observes the border box so a safe-area padding change also fires", () => {
    const { dock } = makeDock(96);
    observeDockHandoff({ targets: makeTargets(1), dock, onChange: vi.fn() });
    expect(ros[0]!.observeOptions).toEqual([{ box: "border-box" }]);
  });

  it("HO-1b uses the measured height, not a constant", () => {
    const { dock } = makeDock(112);
    observeDockHandoff({ targets: makeTargets(1), dock, onChange: vi.fn() });
    fireResize();
    expect(ios[0]!.options?.rootMargin).toBe("0px 0px -112px 0px");
  });

  it("HO-1.g a ratio below 0.5 is not on screen even when isIntersecting is true", () => {
    const { dock } = makeDock(96);
    const [a] = makeTargets(1);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!], dock, onChange });
    fireResize();

    fireIo(0, [entry(a!, 0.2, true)]);
    expect(onChange).toHaveBeenLastCalledWith(false);

    fireIo(0, [entry(a!, 0.5, true)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo(0, [entry(a!, 0.49, true)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("HO-1.h an entry that is not intersecting is off screen", () => {
    const { dock } = makeDock(96);
    const [a] = makeTargets(1);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!], dock, onChange });
    fireResize();
    fireIo(0, [entry(a!, 0.8)]);
    fireIo(0, [entry(a!, 0, false)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("tracks any of N targets", () => {
    const { dock } = makeDock(96);
    const [a, b] = makeTargets(2);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!, b!], dock, onChange });
    fireResize();

    fireIo(0, [entry(a!, 1), entry(b!, 0, false)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo(0, [entry(b!, 0.7)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo(0, [entry(a!, 0, false)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireIo(0, [entry(b!, 0.1)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("HO-2b.a recreates the IO with the new rootMargin when the height changes", () => {
    const { dock, setHeight } = makeDock(96);
    observeDockHandoff({ targets: makeTargets(1), dock, onChange: vi.fn() });
    fireResize();
    expect(ios).toHaveLength(1);

    setHeight(72);
    fireResize();

    expect(ios[0]!.disconnect).toHaveBeenCalledTimes(1);
    expect(ios).toHaveLength(2);
    expect(ios[1]!.options?.rootMargin).toBe("0px 0px -72px 0px");
  });

  it("HO-2b.a state is re-derived from the fresh IO, not carried from the old one", () => {
    const { dock, setHeight } = makeDock(96);
    const [a] = makeTargets(1);
    const onChange = vi.fn();
    observeDockHandoff({ targets: [a!], dock, onChange });
    fireResize();
    fireIo(0, [entry(a!, 1)]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    setHeight(72);
    fireResize();
    fireIo(1, [entry(a!, 0.4)]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("HO-2b.b keeps the same IO when the height does not change", () => {
    const { dock } = makeDock(96);
    observeDockHandoff({ targets: makeTargets(1), dock, onChange: vi.fn() });
    fireResize();
    fireResize();
    expect(ios).toHaveLength(1);
    expect(ios[0]!.disconnect).not.toHaveBeenCalled();
  });

  it("fails open (nothing on screen, so the dock shows) when there are no targets", () => {
    const { dock } = makeDock(96);
    const onChange = vi.fn();
    const dispose = observeDockHandoff({ targets: [], dock, onChange });
    expect(onChange).toHaveBeenCalledWith(false);
    expect(ios).toHaveLength(0);
    expect(() => dispose()).not.toThrow();
  });

  it("fails open when the browser lacks IntersectionObserver or ResizeObserver", () => {
    const { dock } = makeDock(96);
    for (const name of ["IntersectionObserver", "ResizeObserver"]) {
      vi.stubGlobal(name, undefined);
      const onChange = vi.fn();
      const dispose = observeDockHandoff({
        targets: makeTargets(1),
        dock,
        onChange,
      });
      expect(onChange).toHaveBeenCalledWith(false);
      expect(() => dispose()).not.toThrow();
    }
  });

  it("dispose disconnects the RO and the current IO", () => {
    const { dock } = makeDock(96);
    const dispose = observeDockHandoff({
      targets: makeTargets(1),
      dock,
      onChange: vi.fn(),
    });
    fireResize();
    dispose();
    expect(ros[0]!.disconnect).toHaveBeenCalledTimes(1);
    expect(ios[0]!.disconnect).toHaveBeenCalledTimes(1);
  });

  it("dispose after a re-creation disconnects each IO exactly once", () => {
    const { dock, setHeight } = makeDock(96);
    const dispose = observeDockHandoff({
      targets: makeTargets(1),
      dock,
      onChange: vi.fn(),
    });
    fireResize();
    setHeight(60);
    fireResize();
    dispose();
    expect(ios[0]!.disconnect).toHaveBeenCalledTimes(1);
    expect(ios[1]!.disconnect).toHaveBeenCalledTimes(1);
  });

  it("dispose before the first resize callback creates no IO", () => {
    const { dock } = makeDock(96);
    const dispose = observeDockHandoff({
      targets: makeTargets(1),
      dock,
      onChange: vi.fn(),
    });
    dispose();
    expect(ros[0]!.disconnect).toHaveBeenCalledTimes(1);
    expect(ios).toHaveLength(0);
  });
});
