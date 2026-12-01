// @vitest-environment node
import { describe, expect, it } from "vitest";
import { contact } from "@/config/contact";
import { owner } from "@/config/owner";

// Launch blocker, not a merge blocker (OI-4.d). Run it with
// `LAUNCH_READINESS=1 pnpm test`. Step 3.3 removes this gate so the guard
// runs on every test pass; it should then also cover the D-22 phone pattern.
describe.skipIf(process.env.LAUNCH_READINESS !== "1")(
  "launch readiness (D-22, D-23)",
  () => {
    it("OI-4.b uses real owner identity data", () => {
      expect(owner.isPlaceholder).toBe(false);
    });

    it("CL-1.d uses a real phone number", () => {
      expect(contact.phone.isPlaceholder).toBe(false);
    });
  },
);
