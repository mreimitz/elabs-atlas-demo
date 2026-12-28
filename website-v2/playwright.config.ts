import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:4179",
    channel: process.env.ATLAS_TEST_BROWSER === "chrome" ? "chrome" : undefined,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  },
  webServer: {
    command: "pnpm preview --port 4179 --strictPort",
    url: "http://127.0.0.1:4179/welcome/v2/",
    reuseExistingServer: false,
  },
});
