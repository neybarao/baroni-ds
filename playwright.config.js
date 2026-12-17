import { defineConfig, devices } from '@playwright/test';

// Set CHROME_PATH to use an installed Chrome instead of `npx playwright install chromium`.
const executablePath = process.env.CHROME_PATH || undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:6007',
    launchOptions: { executablePath },
  },
  // Chromium always; Firefox and WebKit in CI (or with ALL_BROWSERS=1 where they are installed).
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(process.env.CI || process.env.ALL_BROWSERS
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'], launchOptions: {} } },
          { name: 'webkit', use: { ...devices['Desktop Safari'], launchOptions: {} } },
        ]
      : []),
  ],
  webServer: {
    command: 'node scripts/serve-static.js storybook-static 6007',
    url: 'http://localhost:6007',
    reuseExistingServer: !process.env.CI,
  },
});
