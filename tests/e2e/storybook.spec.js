// Smoke test of the built Storybook: every foundations page renders without errors.
import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';

const indexFile = new URL('../../storybook-static/index.json', import.meta.url);
const stories = existsSync(indexFile)
  ? Object.values(JSON.parse(readFileSync(indexFile, 'utf8')).entries).filter((e) => e.type === 'story')
  : [];

test('Storybook was built (npm run build-storybook)', () => {
  expect(stories.length).toBeGreaterThan(0);
});

for (const story of stories) {
  for (const theme of ['light', 'dark']) {
    test(`${story.title} / ${story.name} renders in ${theme}`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      // Resource errors are reported with their URL below; the browser's own favicon request is ignored.
      page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && errors.push(m.text()));
      page.on('response', (r) => r.status() >= 400 && !r.url().endsWith('/favicon.ico') && errors.push(`${r.status()} ${r.url()}`));
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
      await expect(page.locator('.bf-page')).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
}

test('contrast page reports every pair passing', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.goto(`/iframe.html?id=foundations-color--contrast&viewMode=story&globals=theme:${theme}`);
    await expect(page.locator('.bf-intro')).toContainText('pairs pass in this theme');
  }
});
