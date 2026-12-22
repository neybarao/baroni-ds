// <baroni-side-nav-item> kinds in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-side-nav-item--overview&viewMode=story&globals=theme:light';
const item = (page, k) => page.locator(`baroni-side-nav-item[data-k="${k}"]`);
const link = (page, k) => item(page, k).locator('[part="link"]');

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await item(page, 'link').waitFor();
});

test('renders a link; current has aria-current=page and a heavier weight and other colors', async ({ page }) => {
  await expect(item(page, 'link').getByRole('link', { name: 'Reports' })).toHaveAttribute('href', '#a');
  await expect(link(page, 'current')).toHaveAttribute('aria-current', 'page');
  const style = (k) => link(page, k).evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color, w: getComputedStyle(el).fontWeight }));
  const a = await style('link');
  const c = await style('current');
  expect(c.bg).not.toBe(a.bg);
  expect(c.color).not.toBe(a.color);
  expect(Number(c.w)).toBeGreaterThan(Number(a.w));
});

test('the current item has a bar on its inline-start edge', async ({ page }) => {
  const bar = await link(page, 'current').evaluate((el) => getComputedStyle(el, '::before').content);
  expect(bar).toBe('""');
});

test('end content sits at the end and the icon is decorative', async ({ page }) => {
  await expect(item(page, 'end').locator('[part="icon"]')).toHaveAttribute('aria-hidden', 'true');
  const l = await link(page, 'end').boundingBox();
  const b = await item(page, 'end').locator('baroni-badge').boundingBox();
  expect(l.x + l.width - (b.x + b.width)).toBeLessThan(20);
});

test('keyboard focus shows a focus ring', async ({ page }) => {
  await item(page, 'link').getByRole('link').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  expect(await link(page, 'link').evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});
