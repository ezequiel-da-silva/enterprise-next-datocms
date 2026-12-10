import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run start:standalone",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        // Boot validation rejects loopback SITE_URL under NODE_ENV=production.
        // Probe URL stays on 127.0.0.1; canonical may differ.
        env: {
          ...process.env,
          NEXT_PUBLIC_SITE_URL:
            process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") &&
            !/localhost|127\.0\.0\.1|::1/i.test(process.env.NEXT_PUBLIC_SITE_URL)
              ? process.env.NEXT_PUBLIC_SITE_URL
              : "https://example.com",
        },
      },
});
