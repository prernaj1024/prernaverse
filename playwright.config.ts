import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Keep artifacts off OneDrive — synced folders can delete mid-write traces and flake teardown.
const artifactRoot = path.join(os.tmpdir(), "prerna-os-playwright");

export default defineConfig({
  testDir: "./e2e",
  outputDir: path.join(artifactRoot, "test-results"),
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: path.join(artifactRoot, "html-report") }]],
  use: {
    baseURL: "http://localhost:3000",
    navigationTimeout: 60_000,
    actionTimeout: 15_000,
    // Stop Framer Motion float/tilt so hit targets stay stable for actions.
    reducedMotion: "reduce",
    trace: process.env.CI ? "retain-on-failure" : "off",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
        launchOptions: {
          // Software WebGL so the 3D stage can render in headless runs.
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
        },
      },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
