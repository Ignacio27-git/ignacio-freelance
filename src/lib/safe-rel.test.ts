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
});
