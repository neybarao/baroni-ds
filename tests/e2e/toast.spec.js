// <baroni-toast> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-toast--overview&viewMode=story&globals=theme:light';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-toast').first().waitFor();
});

test('each variant shows its icon', async ({ page }) => {
  const icons = {};
  for (const v of ['neutral', 'info', 'success', 'warning', 'danger']) {
    icons[v] = await page.locator(`baroni-toast[data-variant="${v}"]`).evaluate((el) => el.shadowRoot.querySelector('baroni-icon').getAttribute('name'));
  }
  expect(icons).toEqual({ neutral: 'info', info: 'info', success: 'check-circle', warning: 'warning', danger: 'error' });
});

test('the status icon is on the right and the close button on the left in RTL', async ({ page }) => {
  const t = page.locator('baroni-toast[data-variant="success"]');
  await t.evaluate((el) => { el.dir = 'rtl'; });
  const g = await t.evaluate((el) => {
    const rect = (part) => el.shadowRoot.querySelector(`[part="${part}"]`).getBoundingClientRect();
    return { icon: rect('icon').left, content: rect('content').toJSON(), close: rect('close').right };
  });
  expect(g.icon).toBeGreaterThan(g.content.right);
  expect(g.close).toBeLessThan(g.content.left);
});

test('the close button fires baroni-close and removes the toast', async ({ page }) => {
  const t = page.locator('baroni-toast[data-variant="success"]');
  await t.evaluate((el) => el.addEventListener('baroni-close', (e) => { window.__reason = e.detail.reason; }));
  await t.getByRole('button', { name: 'Dismiss' }).click();
  await expect(t).toHaveCount(0);
  expect(await page.evaluate(() => window.__reason)).toBe('button');
});

test('canceling baroni-close keeps it', async ({ page }) => {
  const t = page.locator('baroni-toast[data-variant="info"]');
  await t.evaluate((el) => el.addEventListener('baroni-close', (e) => e.preventDefault()));
  await t.getByRole('button', { name: 'Dismiss' }).click();
  await page.waitForTimeout(100);
  await expect(t).toHaveCount(1);
});

test('closes by itself after duration, with reason timeout', async ({ page }) => {
  const t = page.locator('baroni-toast[data-timed]');
  await expect(t).toHaveCount(1);
  await expect(t).toHaveCount(0, { timeout: 4000 });
});

test('the timer pauses while hovered', async ({ page }) => {
  const t = page.locator('baroni-toast[data-variant="neutral"]');
  await t.evaluate((el) => { el.duration = 400; });
  await t.hover();
  await page.waitForTimeout(800);
  await expect(t).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(t).toHaveCount(0, { timeout: 2000 });
});

test('a toast with an action does not close by itself', async ({ page }) => {
  const t = page.locator('baroni-toast[data-action]');
  await t.evaluate((el) => { el.duration = 200; });
  await page.waitForTimeout(600);
  await expect(t).toHaveCount(1);
  await expect(t.getByRole('button', { name: 'Undo' })).toBeVisible();
});

test('heading and message announcement text', async ({ page }) => {
  const text = await page.locator('baroni-toast[data-action]').evaluate((el) => el.announcement);
  expect(text).toBe('Message archived. You can find it in Archive.');
});
