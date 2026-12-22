// <baroni-spinner> semantics and sizes in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-spinner--overview&viewMode=story&globals=theme:light';

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-spinner').first().waitFor();
});

test('is a progressbar named "Loading" by default', async ({ page }) => {
  await expect(page.locator('baroni-spinner[data-size="md"]').getByRole('progressbar', { name: 'Loading' })).toBeVisible();
  await expect(page.locator('baroni-spinner[data-label]').getByRole('progressbar', { name: 'Loading comments' })).toBeVisible();
});

test('sizes match the icon sizes and it turns', async ({ page }) => {
  const want = { xs: 16, sm: 20, md: 24, lg: 32, xl: 40 };
  for (const [s, px] of Object.entries(want)) {
    const r = await page.locator(`baroni-spinner[data-size="${s}"]`).evaluate((el) => {
      const b = el.shadowRoot.querySelector('[part="base"]');
      return { w: b.offsetWidth, anim: getComputedStyle(b).animationName };
    });
    expect(r.w, s).toBe(px);
    expect(r.anim).toBe('spin');
  }
});

test('keeps turning with reduced motion, only slower', async ({ page }) => {
  const dur = () => page.locator('baroni-spinner[data-size="md"]').evaluate((el) => parseFloat(getComputedStyle(el.shadowRoot.querySelector('[part="base"]')).animationDuration));
  const normal = await dur();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reduced = await dur();
  expect(reduced).toBeGreaterThan(normal);
});
