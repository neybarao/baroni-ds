// Shared Playwright fixture. The icon fonts load from the pinned jsDelivr release; jsDelivr serves
// that GitHub commit, so tests fetch the same files from raw.githubusercontent.com instead. This keeps
// runs working where the CDN is blocked and pins the exact bytes.
import { test as base, expect } from '@playwright/test';

const cache = new Map(); // one download per file and worker

const CDN = /^https:\/\/cdn\.jsdelivr\.net\/gh\/neybarao\/baroni-icons@([0-9a-f]{40})\/(.+)$/;

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(CDN, async (route) => {
      const [, commit, path] = route.request().url().match(CDN);
      const url = `https://raw.githubusercontent.com/neybarao/baroni-icons/${commit}/${path}`;
      if (!cache.has(url)) {
        const res = await route.fetch({ url });
        if (!res.ok()) throw new Error(`${res.status()} ${url}`);
        cache.set(url, await res.body());
      }
      await route.fulfill({
        status: 200,
        body: cache.get(url),
        headers: { 'content-type': path.endsWith('.woff2') ? 'font/woff2' : 'text/css', 'access-control-allow-origin': '*' },
      });
    });
    await use(page);
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  },
});

export { expect };
