import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3123",
    reducedMotion: "reduce",
    launchOptions: {
      executablePath: process.env.CHROME_BIN,
      args: [
        "--enable-unsafe-swiftshader",
        "--disable-dev-shm-usage",
        "--no-sandbox",
      ],
    },
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3123",
    url: "http://127.0.0.1:3123",
    reuseExistingServer: true,
  },
});
