import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

const recording = path.resolve("test/recordings/guitar-notes.wav");

export default defineConfig({
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          args: [
            "--use-fake-ui-for-media-stream",
            "--use-fake-device-for-media-stream",
            `--use-file-for-fake-audio-capture=${recording}`,
          ],
        },
        permissions: ["microphone"],
      },
    },
    { name: "webkit", use: { ...devices["iPhone 15"] } },
  ],
  testDir: "e2e",
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  webServer: {
    command: "vp dev",
    env: {
      BETTER_AUTH_SECRET: "test-only-secret-0123456789abcdefghij",
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "test",
      GOOGLE_CLIENT_SECRET: "test",
    },
    reuseExistingServer: true,
    url: "http://localhost:3000",
  },
});
