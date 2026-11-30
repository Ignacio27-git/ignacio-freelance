import { describe, expect, it } from "vitest";
import { cx } from "@/lib/cx";

describe("cx", () => {
  it("joins truthy class names with a single space", () => {
    expect(cx("a", "b", "c")).toBe("a b c");
  });

  it("filters falsy values", () => {
    expect(cx("a", false, undefined, null, "", "b")).toBe("a b");
  });

  it("returns an empty string when nothing remains", () => {
    expect(cx(false, undefined)).toBe("");
  });
});
