// Tester Agent (code-test) Playwright config for Echo Orchard.
// Serves game/ as static files only; the game itself loads no test tooling.

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  timeout: 30_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    // 1280x960 CSS at 0.5 scale produces 640x480 screenshots (within 1280x480).
    viewport: { width: 1280, height: 960 },
    deviceScaleFactor: 0.5,
  },
  webServer: {
    command: "python3 -m http.server 4173 --directory game",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 15_000,
  },
});
