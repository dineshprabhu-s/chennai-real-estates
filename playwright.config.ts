import { defineConfig, devices } from "@playwright/test";

import { loadTestEnv } from "./tests/e2e/support/env";

// `.env.test.local` holds the nonproduction target and the broker account.
// Values already present in the environment win, so CI can inject them.
for (const [key, value] of Object.entries(loadTestEnv())) {
  process.env[key] ??= value;
}

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const authFile = "playwright/.auth/broker.json";

const serverEnv: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(process.env).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  ),
  // A separate build directory lets the suite run beside the normal dev server.
  NEXT_DIST_DIR: ".next-e2e",
};

export default defineConfig({
  testDir: "./tests/e2e",
  // One worker: several specs write to the same nonproduction project.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // Retries would re-submit public enquiries and trip the duplicate guard.
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [["github"], ["blob"]]
    : [["list"], ["html", { open: "never" }]],
  globalTeardown: "./tests/e2e/support/global-teardown.ts",
  use: {
    baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"], storageState: authFile },
      dependencies: ["setup"],
      testIgnore: /auth\.setup\.ts/,
    },
    {
      name: "mobile-chrome",
      // Public read-only journeys, so the mobile run never writes data twice.
      testMatch:
        /public\/(navigation|static-pages|areas|property-detail|not-found)\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: serverEnv,
    stdout: "pipe",
    stderr: "pipe",
  },
});
