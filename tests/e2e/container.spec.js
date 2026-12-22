// <baroni-container> layout in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-container--overview&viewMode=story&globals=theme:light';
const c = (page, k) => page.locator(`baroni-container[data-c="${k}"]`);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(overview);
  await c(page, 'sm').waitFor();
});

test('sizes follow the breakpoint scale and the content is centered', async ({ page }) => {
  expect((await c(page, 'sm').boundingBox()).width).toBe(640);
  expect((await c(page, 'md').boundingBox()).width).toBe(768);
  expect((await c(page, 'lg').boundingBox()).width).toBe(1024);
  const box = await c(page, 'sm').boundingBox();
  const parent = await c(page, 'sm').evaluate((el) => el.parentElement.getBoundingClientRect().toJSON());
  expect(Math.abs(box.x - parent.left - (parent.right - (box.x + box.width)))).toBeLessThan(1);
});

test('inline padding, removed by flush', async ({ page }) => {
  const pad = (k) => c(page, k).evaluate((el) => getComputedStyle(el).paddingInlineStart);
  expect(await pad('sm')).toBe('16px');
  expect(await pad('flush')).toBe('0px');
});

test('never wider than the screen', async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 900 });
  const w = (await c(page, 'lg').boundingBox()).width;
  expect(w).toBeLessThanOrEqual(500);
});
