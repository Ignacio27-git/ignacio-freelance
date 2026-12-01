import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { contact } from "../../src/config/contact";

// LG-1.7: when the export was built with real data (.env.local or Cloudflare
// variables), no legal page may still carry pending text. With placeholder
// data the check is skipped on purpose, with a visible reason.
const builtWithPlaceholders = contact.phone.isPlaceholder;

for (const file of ["out/aviso-legal.html", "out/politica-privacidad.html"]) {
  test(`LG-1.7 ${file} has no pending text`, () => {
    test.skip(builtWithPlaceholders, "built with placeholder data (no .env.local)");
    expect(readFileSync(file, "utf8")).not.toContain("[Pendiente:");
  });
}
