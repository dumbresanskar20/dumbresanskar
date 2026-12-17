import "dotenv/config";
import { defineConfig } from "@playwright/test";
const baseURL = process.env.AUTH_URL || "http://localhost:3000";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 120000,
  expect: { timeout: 15000 },
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "off",
  },
  webServer: {
    command:
      "npm run start -- --hostname 127.0.0.1 --port " +
      (new URL(baseURL).port || 3000),
    url: baseURL,
    reuseExistingServer: true,
    timeout: 90000,
  },
});
