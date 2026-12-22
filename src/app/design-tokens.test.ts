// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");
const designMd = readFileSync(
  new URL("../../DESIGN.md", import.meta.url),
  "utf8",
);

/** Finds the first block whose header matches; returns its span and body. */
function findBlock(header: RegExp): { start: number; end: number; body: string } {
  const match = header.exec(css);
  if (!match) throw new Error(`Block not found: ${header}`);
  let depth = 1;
  let i = match.index + match[0].length;
  const bodyStart = i;
  while (i < css.length && depth > 0) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") depth -= 1;
    i += 1;
  }
  return { start: match.index, end: i, body: css.slice(bodyStart, i - 1) };
}

/** Returns the body of the first block whose header matches. */
function blockAt(header: RegExp): string {
  return findBlock(header).body;
}

/** Returns the body of the first `@theme` block with the given modifier. */
function themeBlock(modifier: "" | "inline" = ""): string {
  return blockAt(
    new RegExp(`@theme${modifier ? `\\s+${modifier}` : ""}\\s*\\{`),
  );
}

function declarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of block.matchAll(/(--[\w*-]+)\s*:\s*([^;]+);/g)) {
    map.set(m[1]!, m[2]!.trim().replace(/\s+/g, " "));
  }
  return map;
}

const theme = declarations(themeBlock());
const colors = new Map(
  [...theme].filter(
    ([name, value]) => name.startsWith("--color-") && value !== "initial",
  ),
);

const EXPECTED_COLORS: Record<string, string> = {
  desk: "#212833",
  "desk-deep": "#191f28",
  "desk-line": "#38414e",
  "on-desk": "#f2f4f7",
  "on-desk-muted": "#b6bfcc",
  card: "#fbfbf9",
  "card-line": "#e1e3e6",
  ink: "#13161b",
  "ink-muted": "#525a65",
  accent: "#1d3a63",
  "accent-deep": "#142b4b",
  "on-accent": "#ffffff",
  "focus-on-desk": "#9dc3f0",
  whatsapp: "#1daa61",
};

function color(name: string): string {
  const value = colors.get(`--color-${name}`);
  if (!value) throw new Error(`Undeclared colour token: ${name}`);
  return value;
}

describe("DT-1 semantic colours", () => {
  it("DT-1.a declares exactly the 14 colours with the expected hex", () => {
    const declared = Object.fromEntries(
      [...colors].map(([name, value]) => [name.replace("--color-", ""), value]),
    );
    expect(declared).toEqual(EXPECTED_COLORS);
  });

  it("resets the default Tailwind palette", () => {
    expect(theme.get("--color-*")).toBe("initial");
  });

  it("matches the DESIGN.md frontmatter (source of truth)", () => {
    for (const [name, hex] of Object.entries(EXPECTED_COLORS)) {
      expect(designMd).toContain(`${name}: "${hex}"`);
    }
  });

  it("DT-1.b has no green-tint and no dark-scheme rules", () => {
    expect(css).not.toContain("green-tint");
    expect(css).not.toContain("--color-green");
    expect(css).not.toContain("prefers-color-scheme");
    expect(css).not.toMatch(/\bdark:/);
  });
});

describe("DT-1.c no green token or class", () => {
  const ROOT = fileURLToPath(new URL("../", import.meta.url));
  const SELF = "app/design-tokens.test.ts";

  function walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return /\.(css|tsx?)$/.test(entry.name) ? [full] : [];
    });
  }

  it("has no green token or utility anywhere in src", () => {
    const offenders = walk(ROOT)
      .filter((file) => relative(ROOT, file).replaceAll("\\", "/") !== SELF)
      .filter((file) => /green/i.test(readFileSync(file, "utf8")))
      .map((file) => relative(ROOT, file));
    expect(offenders).toEqual([]);
  });
});

describe("DT-2 type scale", () => {
  const roles = [
    "display",
    "headline",
    "title",
    "title-step",
    "lead",
    "body",
    "label",
  ];

  it("DT-2.a declares a --text token with size, line-height and weight per role", () => {
    for (const role of roles) {
      expect(theme.has(`--text-${role}`), `--text-${role}`).toBe(true);
      expect(theme.has(`--text-${role}--line-height`), role).toBe(true);
      expect(theme.has(`--text-${role}--font-weight`), role).toBe(true);
    }
  });

  it("declares the action sizes and the wide steps", () => {
    for (const name of [
      "action",
      "display-wide",
      "headline-wide",
      "lead-wide",
    ]) {
      expect(theme.has(`--text-${name}`), name).toBe(true);
    }
    expect(theme.get("--text-action")).toBe("1.25rem");
  });

  it("FCB-10 removes the dock-only text size", () => {
    expect([...theme.keys()].filter((n) => n.includes("action-dock"))).toEqual(
      [],
    );
    expect(css).not.toContain("text-action-dock");
  });

  it("DS-B3 sets the label size to 14px", () => {
    expect(theme.get("--text-label")).toBe("0.875rem");
  });

  it("DT-2.b never uses weight 600", () => {
    const weights = [...theme]
      .filter(([name]) => name.endsWith("--font-weight"))
      .map(([, value]) => Number(value));
    expect(weights.length).toBeGreaterThan(0);
    for (const weight of weights) {
      expect([400, 500, 700, 800]).toContain(weight);
    }
    expect(css).not.toMatch(/font-weight:\s*600/);
  });
});

describe("DT-3 radii, shadows, easing", () => {
  it("DT-3.a declares radii, both shadows and the single easing", () => {
    expect(theme.get("--radius-focus")).toBe("6px");
    expect(theme.get("--radius-button")).toBe("10px");
    expect(theme.get("--radius-card")).toBe("14px");
    expect(theme.get("--radius-circle")).toBe("50%");
    expect(theme.get("--shadow-desk")).toBe(
      "0 2px 4px rgba(0, 0, 0, 0.18), 0 18px 40px rgba(0, 0, 0, 0.32)",
    );
    expect(theme.has("--shadow-dock")).toBe(false);
    expect(css).not.toContain("shadow-dock");
    expect(theme.get("--ease-out-expo")).toBe("cubic-bezier(0.16, 1, 0.3, 1)");
    const easings = [...theme.keys()].filter((n) => n.startsWith("--ease-"));
    expect(easings).toEqual(["--ease-out-expo"]);
  });
});

describe("DT-4 layout tokens and breakpoints", () => {
  const rem = (value: string | undefined) =>
    Number.parseFloat(value ?? "NaN") * 16;

  it("DT-4.a declares breakpoints, gutter and a max-width token", () => {
    expect(theme.get("--breakpoint-*")).toBe("initial");
    expect(theme.get("--breakpoint-wide")).toBe("47.5rem");
    expect(theme.get("--breakpoint-desktop")).toBe("64rem");
    expect(theme.get("--spacing-gutter")).toBe("16px");
    expect(theme.get("--spacing-gutter-wide")).toBe("32px");
    expect(theme.get("--container-page")).toBe("1040px");
  });

  it("DT-4.b section spacing is 88px, 128px from wide, never gated by desktop", () => {
    expect(theme.get("--spacing-section")).toBe("88px");
    expect(theme.get("--spacing-section-wide")).toBe("128px");
    expect(css).not.toMatch(/desktop:py-section/);
  });

  it("DT-4.c rem breakpoints equal the px values in DESIGN.md", () => {
    expect(rem(theme.get("--breakpoint-wide"))).toBe(760);
    expect(rem(theme.get("--breakpoint-desktop"))).toBe(1024);
    expect(designMd).toContain("desde 760px");
    expect(designMd).toContain("por debajo de 1024px");
  });
});

describe("DT-5 font mapping", () => {
  it("maps --font-sans under @theme inline to the next/font variable", () => {
    const inline = declarations(themeBlock("inline"));
    expect(inline.get("--font-sans")).toMatch(/^var\(--font-hanken-grotesk\)/);
  });
});

describe("DT-7 base layer", () => {
  it("DT-7.a styles body and focus-visible per surface", () => {
    expect(css).toMatch(
      /body\s*\{[^}]*bg-desk[^}]*text-on-desk[^}]*font-sans/s,
    );
    expect(css).toMatch(
      /:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus-ring, var\(--color-focus-on-desk\)\)/s,
    );
    expect(css).toMatch(
      /\[data-surface="card"\]\s*\{[^}]*--focus-ring:\s*var\(--color-accent\)/s,
    );
  });

  describe("DT-7.a dock clearance (LV-2.a)", () => {
    const MEDIA = /@media\s*\(width\s*<\s*64rem\)\s*\{/;
    const BOTTOM_PADDING = /(^|[\s;{])(scroll-)?padding-bottom\s*:/m;

    it("declares bottom clearance only inside the < 64rem media block", () => {
      const { start, end } = findBlock(MEDIA);
      const outside = css.slice(0, start) + css.slice(end);
      expect(outside).not.toMatch(BOTTOM_PADDING);
      expect(blockAt(MEDIA)).toMatch(BOTTOM_PADDING);
    });

    it("puts the px fallback before the @supports env() override", () => {
      const media = blockAt(MEDIA);
      const supports = /@supports\s*\(padding:\s*env\(safe-area-inset-bottom\)\)\s*\{/;
      const supportsAt = media.search(supports);
      expect(supportsAt).toBeGreaterThan(-1);
      const before = media.slice(0, supportsAt);
      expect(before).toMatch(/scroll-padding-bottom:\s*var\(--dock-clearance\)/);
      expect(before).toMatch(/(^|[\s;{])padding-bottom:\s*var\(--dock-clearance\)/m);
    });

    it("overrides body and html with env(safe-area-inset-bottom, 0px)", () => {
      const supports = blockAt(
        /@supports\s*\(padding:\s*env\(safe-area-inset-bottom\)\)\s*\{/,
      );
      const envFor = (name: string) =>
        `calc\\(\\s*var\\(--${name}\\)\\s*\\+\\s*env\\(safe-area-inset-bottom,\\s*0px\\)\\s*\\)`;
      expect(supports).toMatch(
        new RegExp(
          `html\\s*\\{[^}]*scroll-padding-bottom:\\s*${envFor("dock-clearance")}`,
          "s",
        ),
      );
      expect(supports).toMatch(
        new RegExp(
          `body\\s*\\{[^}]*(^|[\\s;])padding-bottom:\\s*${envFor("dock-clearance")}`,
          "s",
        ),
      );
    });

    it("DT-7'.a sets --dock-clearance to 140px (16 + 56 + 12 + 56)", () => {
      expect(css).toMatch(/--dock-clearance:\s*140px/);
    });

    it("DT-7'.b uses one clearance variable for both body and scroll padding", () => {
      expect(css).not.toMatch(/--dock-scroll-clearance/);
      expect(css).toMatch(/scroll-padding-bottom:\s*var\(--dock-clearance\)/);
      expect(css).toMatch(/(^|[\s;{])padding-bottom:\s*var\(--dock-clearance\)/m);
    });

    it("DT-W1.b keeps the whatsapp hex in a single declaration", () => {
      expect(css.match(/#1daa61/gi)).toHaveLength(1);
    });
  });

  it("DT-7.c selects text with focus-on-desk and ink, never the accent", () => {
    const selection = blockAt(/::selection\s*\{/);
    const decl = declarations(selection.replace(/(background|color):/g, "--$1:"));
    expect(decl.get("--background")).toBe("var(--color-focus-on-desk)");
    expect(decl.get("--color")).toBe("var(--color-ink)");
    expect(selection).not.toMatch(/accent/);
  });

  it("honours reduced motion", () => {
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});

describe("DT-8 AA contrast guarantee", () => {
  type Kind = "text" | "ui" | "focus";
  const THRESHOLD: Record<Kind, number> = { text: 4.5, ui: 3, focus: 3 };
  /** Decorative separators are exempt from contrast checks. */
  const EXEMPT = ["desk-line", "card-line"];
  const PAIRS: ReadonlyArray<readonly [string, string, Kind]> = [
    ["on-desk", "desk", "text"],
    ["on-desk", "desk-deep", "text"],
    ["on-desk-muted", "desk", "text"],
    ["on-desk-muted", "desk-deep", "text"],
    ["ink", "card", "text"],
    ["ink-muted", "card", "text"],
    ["accent", "card", "text"],
    ["accent-deep", "card", "text"],
    ["on-accent", "accent", "text"],
    ["on-accent", "accent-deep", "text"],
    ["accent", "card", "ui"],
    ["focus-on-desk", "desk", "focus"],
    ["focus-on-desk", "desk-deep", "focus"],
    ["accent", "card", "focus"],
    ["ink", "focus-on-desk", "text"],
    ["on-accent", "whatsapp", "ui"],
  ];

  it("DT-8.a every pair meets its threshold", () => {
    expect(PAIRS).toHaveLength(16);
    for (const [fg, bg, kind] of PAIRS) {
      const ratio = contrastRatio(color(fg), color(bg));
      expect(ratio, `${fg} on ${bg} (${kind})`).toBeGreaterThanOrEqual(
        THRESHOLD[kind],
      );
    }
  });

  it("DT-8'.a pins the whatsapp button pair at 3:1 against the exact hex", () => {
    expect(color("whatsapp").toLowerCase()).toBe("#1daa61");
    expect(contrastRatio(color("on-accent"), color("whatsapp"))).toBeGreaterThanOrEqual(3);
  });

  it("documents the exempt decorative tokens as declared", () => {
    for (const name of EXEMPT) {
      expect(colors.has(`--color-${name}`)).toBe(true);
    }
  });

  it("DT-8.d fails explicitly on an undeclared token", () => {
    expect(() => color("bogus")).toThrow(/Undeclared colour token: bogus/);
  });
});
