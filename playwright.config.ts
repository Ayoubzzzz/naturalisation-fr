import { defineConfig, devices } from "@playwright/test";

// Builds the site with the fake content in tests/fixtures/content, then serves out/.
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:4173", trace: "off" },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run build && node scripts/serve.mjs out 4173",
    env: { CONTENT_DIR: "tests/fixtures/content" },
    url: "http://localhost:4173",
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
});
