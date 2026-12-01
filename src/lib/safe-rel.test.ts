import { describe, expect, it } from "vitest";
import { withSafeRel } from "@/lib/safe-rel";

describe("withSafeRel", () => {
  it("adds noopener noreferrer for target _blank", () => {
    expect(withSafeRel("_blank", undefined)).toBe("noopener noreferrer");
  });

  it("merges with an existing rel without duplicates", () => {
    const rel = withSafeRel("_blank", "nofollow noopener");
    expect(rel?.split(" ").sort()).toEqual(["nofollow", "noopener", "noreferrer"]);
  });

  it("leaves rel untouched for other targets", () => {
    expect(withSafeRel(undefined, "nofollow")).toBe("nofollow");
    expect(withSafeRel("_self", undefined)).toBeUndefined();
  });

  it("UA-1.h with allowReferrer adds only noopener for target _blank", () => {
    expect(withSafeRel("_blank", undefined, { allowReferrer: true })).toBe(
      "noopener",
    );
  });

  it("keeps caller tokens without duplicates and never adds noreferrer when opted out", () => {
    const rel = withSafeRel("_blank", "nofollow noopener", {
      allowReferrer: true,
    });
    expect(rel?.split(" ").sort()).toEqual(["nofollow", "noopener"]);
  });

  it("leaves rel untouched for other targets even when opted out", () => {
    expect(withSafeRel(undefined, undefined, { allowReferrer: true })).toBeUndefined();
    expect(withSafeRel("_self", "nofollow", { allowReferrer: true })).toBe(
      "nofollow",
    );
  });

  it("treats allowReferrer false like the default", () => {
    expect(withSafeRel("_blank", undefined, { allowReferrer: false })).toBe(
      "noopener noreferrer",
    );
  });
});
