// <baroni-grid> layout in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-grid--overview&viewMode=story&globals=theme:light';
const grid = (page, g) => page.locator(`baroni-grid[data-g="${g}"]`);
const lefts = (loc) => loc.locator('div').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await grid(page, 'cols').waitFor();
});

test('columns="3" makes three equal columns and a cell can span two', async ({ page }) => {
  const g = grid(page, 'cols');
  const cols = await g.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(cols).toBe(3);
  const x = await lefts(g);
  expect(new Set(x.slice(0, 3)).size).toBe(3);
  expect(x[3]).toBe(x[0]);
  const widths = await g.locator('div').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
  expect(widths[3]).toBeGreaterThan(widths[0] * 1.9);
});

test('min-column fits as many columns as the width allows', async ({ page }) => {
  const g = grid(page, 'auto');
  const n = () => g.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  // 36rem wide, 10rem minimum and an 0.75rem gap: three columns.
  expect(await n()).toBe(3);
  await g.evaluate((el) => (el.style.maxInlineSize = '20rem'));
  await expect.poll(n).toBe(1);
  await g.evaluate((el) => (el.style.maxInlineSize = '21rem'));
  await expect.poll(n).toBe(2);
});

test('min-column is not reflected while unset', async ({ page }) => {
  await expect(grid(page, 'cols')).not.toHaveAttribute('min-column', /.*/);
});

test('columns is clamped between 1 and 12', async ({ page }) => {
  const g = grid(page, 'cols');
  const n = () => g.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await g.evaluate((el) => (el.columns = 40));
  await expect.poll(n).toBe(12);
  await g.evaluate((el) => (el.columns = 0));
  // One explicit column (the cell that spans two adds an implicit one, so read the setting).
  await expect.poll(() => g.evaluate((el) => el.style.getPropertyValue('--_cols'))).toBe('1');
});
