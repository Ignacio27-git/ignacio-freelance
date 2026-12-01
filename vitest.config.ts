import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Unit tests always see the placeholder dataset, whatever the developer shell
// exports (SE-4.1). Real-shaped data is exercised with fixtures and stubEnv.
const SITE_ENV_NAMES = [
  "SITE_PHONE_E164",
  "SITE_PHONE_DISPLAY",
  "SITE_OWNER_NAME",
  "SITE_OWNER_NIF",
  "SITE_OWNER_STREET",
  "SITE_OWNER_POSTAL_CODE",
  "SITE_OWNER_CITY",
  "SITE_OWNER_PROVINCE",
  "SITE_OWNER_COUNTRY",
  "SITE_OWNER_EMAIL",
  "SITE_REQUIRE_REAL_DATA",
];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    env: Object.fromEntries(SITE_ENV_NAMES.map((name) => [name, ""])),
    globals: false,
    include: [
      "src/**/*.test.{ts,tsx}",
      "scripts/**/*.test.ts",
      "tests/architecture/**/*.test.ts",
    ],
    exclude: ["node_modules/**", "tests/e2e/**"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
