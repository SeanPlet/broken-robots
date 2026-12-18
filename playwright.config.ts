import { defineConfig } from "@playwright/test";

// Browser tests against the built, prerendered site, served the way GitHub
// Pages serves it (see pagesLikePreview in vite.config.ts).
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
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
  ],
  webServer: {
    command: "npm run build && npx vite preview",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
