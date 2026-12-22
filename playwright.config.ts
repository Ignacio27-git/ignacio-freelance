import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// `next build` loads .env.local itself; Playwright must see the same values so
// expectations derived from `contact`/`owner` match the built HTML. Variables
// already in the environment win (process.loadEnvFile never overwrites).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 4180;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    // Specs run against the settled static page; tests/e2e/motion.spec.ts opts
    // back into motion explicitly (PM-8).
    reducedMotion: "reduce",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `pnpm exec serve out -l ${PORT} --no-port-switching --no-clipboard`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
  },
});
