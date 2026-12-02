import { describe, expect, it } from "vitest";
import { newTabHint } from "@/content/a11y";

describe("a11y content", () => {
  it("LS-B2 exposes the new-tab hint as a leading-comma suffix", () => {
    expect(newTabHint).toBe(", se abre en una pestaña nueva");
  });
});
