// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");

/**
 * Returns the body of the first block whose header matches inside `source`.
 * Local on purpose: design-tokens.test.ts `findBlock` returns the first match
 * only, and globals.css holds two reduced-motion blocks.
 */
function blockIn(source: string, header: RegExp): string {
  const match = header.exec(source);
  if (!match) throw new Error(`Block not found: ${header}`);
  let depth = 1;
  let i = match.index + match[0].length;
  const bodyStart = i;
  while (i < source.length && depth > 0) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") depth -= 1;
    i += 1;
  }
  return source.slice(bodyStart, i - 1);
}

const MOTION_CLASSES = [".enter-card", ".enter-note", ".reveal", ".turn-card"];
const KEYFRAMES = ["enter-card", "enter-note", "reveal", "turn-card"];
const ALLOWED_PROPERTIES = new Set(["opacity", "transform", "translate"]);

const components = blockIn(css, /@layer\s+components\s*\{/);
const supports = blockIn(components, /@supports\s*\(animation-timeline:\s*view\(\)\)\s*\{/);
const reducedMotion = blockIn(components, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/);

/** Declaration names in order, e.g. ["animation", "animation-timeline"]. */
function declarationNames(block: string): string[] {
  return [...block.matchAll(/(?:^|[;{\s])([a-z-]+)\s*:/g)].map((m) => m[1]!);
}

function rule(source: string, selector: string): string {
  return blockIn(source, new RegExp(`${selector.replace(".", "\\.")}\\s*\\{`));
}

describe("motion keyframes (PM-4.a)", () => {
  it.each(KEYFRAMES)("%s has a from-only frame animating transform/opacity only", (name) => {
    const body = blockIn(css, new RegExp(`@keyframes\\s+${name}\\s*\\{`));
    expect(body).not.toMatch(/\bto\s*\{|\d+%\s*\{/);
    const from = blockIn(body, /from\s*\{/);
    const props = declarationNames(from);
    expect(props.length).toBeGreaterThan(0);
    for (const prop of props) expect(ALLOWED_PROPERTIES.has(prop)).toBe(true);
    expect(props).toContain("opacity");
  });

  it("starts the card and the reveals from the specified offsets", () => {
    expect(blockIn(css, /@keyframes\s+enter-card\s*\{/)).toContain("translateY(12px)");
    expect(blockIn(css, /@keyframes\s+reveal\s*\{/)).toContain("translateY(16px)");
    expect(blockIn(css, /@keyframes\s+turn-card\s*\{/)).toContain(
      "perspective(1200px) rotateY(-10deg)",
    );
    expect(blockIn(css, /@keyframes\s+enter-note\s*\{/)).not.toContain("transform");
  });
});

describe("dock under reduced motion (D-150)", () => {
  const base = blockIn(css, /@layer\s+base\s*\{/);
  const baseReduced = blockIn(base, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/);
  const dock = blockIn(baseReduced, /\[data-dock-state\]\s*\{/);

  it("keeps a 350ms ease-out opacity fade and drops the movement", () => {
    expect(dock).toMatch(/transition-property:\s*opacity,\s*visibility\s*!important/);
    expect(dock).toMatch(/transition-duration:\s*350ms,\s*0s\s*!important/);
    expect(dock).toMatch(/transition-timing-function:\s*ease-out\s*!important/);
  });

  it("never interpolates visibility: it flips at once on show and after the fade on hide", () => {
    // Some iOS Safari versions flip a transitioned `visibility` at 50% progress,
    // so the dock stayed invisible while its opacity rose, then popped.
    expect(dock).toMatch(/transition-delay:\s*0s,\s*350ms\s*!important/);
    const shown = blockIn(baseReduced, /\[data-dock-state="visible"\]\s*\{/);
    expect(shown).toMatch(/transition-delay:\s*0s\s*!important/);
    expect(dock).toMatch(/translate:\s*none\s*!important/);
  });

  it("lives in the base layer, after the global cut it overrides", () => {
    // !important reverses layer order, so the exception must share the layer
    // of the 0.01ms rule and win on specificity, placed after it.
    expect(baseReduced.indexOf("[data-dock-state]")).toBeGreaterThan(
      baseReduced.indexOf("transition-duration: 0.01ms"),
    );
  });
});

describe("timed gestures (PM-1, PM-4.b)", () => {
  it("runs the card entrance 500ms and the note 300ms on the single curve", () => {
    expect(rule(components, ".enter-card")).toMatch(
      /animation:\s*enter-card\s+500ms\s+var\(--ease-out-expo\)\s+backwards/,
    );
    expect(rule(components, ".enter-note")).toMatch(
      /animation:\s*enter-note\s+300ms\s+var\(--ease-out-expo\)\s+backwards/,
    );
  });

  it("keeps the timed gestures outside the @supports guard", () => {
    expect(supports).not.toContain(".enter-card");
    expect(supports).not.toContain(".enter-note");
  });
});

describe("scroll-linked gestures (PM-2, PM-3)", () => {
  it("declares .reveal and .turn-card only inside @supports (animation-timeline: view())", () => {
    const outside = components.replace(supports, "").replace(reducedMotion, "");
    expect(supports).toContain(".reveal");
    expect(supports).toContain(".turn-card");
    expect(outside).not.toMatch(/\.reveal\s*\{/);
    expect(outside).not.toMatch(/\.turn-card\s*\{/);
    expect(css.replace(components, "")).not.toContain("animation-timeline");
  });

  it.each([".reveal", ".turn-card"])(
    "%s declares timeline and range after the animation shorthand",
    (selector) => {
      const names = declarationNames(rule(supports, selector));
      const shorthand = names.indexOf("animation");
      expect(shorthand).toBeGreaterThanOrEqual(0);
      expect(names.indexOf("animation-timeline")).toBeGreaterThan(shorthand);
      expect(names.indexOf("animation-range")).toBeGreaterThan(shorthand);
    },
  );

  it("reveals over entry 0% to 35%, linear and filled both ways", () => {
    const body = rule(supports, ".reveal");
    expect(body).toMatch(/animation:\s*reveal\s+linear\s+both/);
    expect(body).toMatch(/animation-timeline:\s*view\(\)/);
    expect(body).toMatch(/animation-range:\s*entry 0% entry 35%/);
  });

  it("turns the card from the left over entry 10% to cover 20%, linear", () => {
    const body = rule(supports, ".turn-card");
    expect(body).toMatch(/animation:\s*turn-card\s+linear\s+both/);
    expect(body).toMatch(/animation-timeline:\s*view\(\)/);
    expect(body).toMatch(/animation-range:\s*entry 10% cover 20%/);
    expect(body).toMatch(/transform-origin:\s*left center/);
  });
});

describe("reduced motion (PM-5.a, PM-5.b)", () => {
  it.each(MOTION_CLASSES)("%s gets animation: none", (selector) => {
    expect(reducedMotion).toContain(selector);
    expect(reducedMotion).toMatch(/animation:\s*none/);
  });

  it("is the last block of the components layer, after @supports", () => {
    expect(components.indexOf("@media")).toBeGreaterThan(components.indexOf("@supports"));
    expect(components.trimEnd().endsWith(`${reducedMotion}}`)).toBe(true);
  });

  it("keeps the global reduced-motion rule for other elements (PM-5.d)", () => {
    expect(css).toMatch(/animation-duration:\s*0\.01ms\s*!important/);
  });
});

describe("easing and tokens (PM-4.c, PM-4.d)", () => {
  it("only uses var(--ease-out-expo) or linear in motion classes", () => {
    expect(components).not.toContain("cubic-bezier(");
    const easings = [...components.matchAll(/animation:\s*([^;]+);/g)]
      .map((m) => m[1]!)
      .filter((value) => value !== "none");
    expect(easings).toHaveLength(4);
    for (const value of easings) {
      expect(value).toMatch(/var\(--ease-out-expo\)|\blinear\b/);
    }
  });

  it("defines --ease-out-expo as the only --ease-* property in the file", () => {
    const names = new Set([...css.matchAll(/(--ease-[\w-]+)\s*:/g)].map((m) => m[1]!));
    expect([...names]).toEqual(["--ease-out-expo"]);
  });

  it("does not add motion rules to @theme", () => {
    expect(blockIn(css, /@theme\s*\{/)).not.toMatch(/@keyframes|--animate-/);
  });
});
