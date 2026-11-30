import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end, accessibility and visual tests of the exported site (npm run build first).
 * Cross-browser: Chromium, Firefox and WebKit (Safari's engine) on desktop, plus an Android and an iPhone profile.
 * Visual snapshots are taken in Chromium only (fonts render slightly differently per engine and OS).
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  workers: process.env.CI ? 2 : 3, // each page runs WebGL; more parallel browsers starve the GPU and time out
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: "disabled" } },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: { baseURL: "http://127.0.0.1:4410", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "node e2e/serve.mjs", url: "http://127.0.0.1:4410/", reuseExistingServer: !process.env.CI },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, grepInvert: /@visual/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, grepInvert: /@visual/ },
    { name: "android", use: { ...devices["Pixel 7"] }, grepInvert: /@visual/ },
    { name: "iphone", use: { ...devices["iPhone 14"] }, grepInvert: /@visual/ },
  ],
});
