import { defineConfig } from "@playwright/test";

// Browser tests against the built, prerendered site, served the way GitHub
// Pages serves it (see pagesLikePreview in vite.config.ts). The tests in
// unreleased/ run against the build with unreleased games in it, on its own
// port; the rest against the one that is published.
const desktop = { viewport: { width: 1440, height: 900 } };
const mobile = { viewport: { width: 390, height: 844 }, hasTouch: true };
const released = { testIgnore: "unreleased/**" };
const unreleased = { testMatch: "unreleased/**/*.spec.ts" };
const unreleasedURL = "http://127.0.0.1:4174";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel:
      process.env.TEST_BROWSER ??
      (process.platform === "win32" ? "msedge" : undefined),
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", ...released, use: desktop },
    { name: "mobile", ...released, use: mobile },
    {
      name: "unreleased-desktop",
      ...unreleased,
      use: { ...desktop, baseURL: unreleasedURL },
    },
    {
      name: "unreleased-mobile",
      ...unreleased,
      use: { ...mobile, baseURL: unreleasedURL },
    },
  ],
  webServer: [
    {
      command: "npm run build && npm run preview",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      command: "npm run build:unreleased && npm run preview:unreleased",
      url: unreleasedURL,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
