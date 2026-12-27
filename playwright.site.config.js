// Regression tests of the public website (site/), against the files that get published. The Docs site workflow runs them
// before every deploy. Build first (npm run docs:build), with the same SITE_BASE.
import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.CHROME_PATH || undefined;
const base = process.env.SITE_BASE ?? '/';
// Text looks the same on every Linux, whatever its font settings, so the reference images match.
const args = ['--font-render-hinting=none', '--disable-lcd-text', '--disable-font-subpixel-positioning'];
const visual = /visual\.spec\.js/;

export default defineConfig({
  testDir: 'tests/site',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Reference images are made once, in Chromium on Linux.
  snapshotPathTemplate: '{testDir}/screenshots/{arg}{ext}',
  use: {
    baseURL: `http://localhost:6008${base}`,
    trace: 'retain-on-failure',
  },
  projects: [
    // Playwright turns off the browser's Back/Forward memory (bfcache) by default. Visitors have it, so the tests do too.
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { executablePath, args, ignoreDefaultArgs: ['--disable-back-forward-cache'] } } },
    ...(process.env.CI || process.env.ALL_BROWSERS
      ? [
          { name: 'firefox', testIgnore: visual, use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', testIgnore: visual, use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
  webServer: {
    command: `node scripts/serve-static.js site/dist 6008 ${base}`,
    url: `http://localhost:6008${base}`,
    reuseExistingServer: !process.env.CI,
  },
});
