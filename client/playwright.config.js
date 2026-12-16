// Browser end to end tests. Every origin runs locally with the scripted model, so no
// test calls a real provider or the internet.
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:8080",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node scripts/build.mjs --env local --quiet && node scripts/serve.mjs --log test-logs/requests.log",
    url: "http://127.0.0.1:8080/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
