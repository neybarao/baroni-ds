// <baroni-stack> layout in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-stack--overview&viewMode=story&globals=theme:light';
const stack = (page, s) => page.locator(`baroni-stack[data-s="${s}"]`);
const style = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el)[p], prop);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await stack(page, 'vertical').waitFor();
});

test('vertical by default with the md gap; children stack in source order', async ({ page }) => {
  const s = stack(page, 'vertical');
  expect(await style(s, 'flexDirection')).toBe('column');
  expect(await style(s, 'rowGap')).toBe('16px');
  const boxes = await s.locator('div').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(boxes[1]).toBeGreaterThan(boxes[0]);
});

test('horizontal with gap xs and justify end', async ({ page }) => {
  const s = stack(page, 'row');
  expect(await style(s, 'flexDirection')).toBe('row');
  expect(await style(s, 'columnGap')).toBe('8px');
  expect(await style(s, 'justifyContent')).toMatch(/end$/);
  const sb = await s.boundingBox();
  const last = await s.locator('baroni-button').last().boundingBox();
  expect(Math.abs(sb.x + sb.width - (last.x + last.width))).toBeLessThan(1);
});

test('wrap moves children to a new line', async ({ page }) => {
  const s = stack(page, 'wrap');
  expect(await style(s, 'flexWrap')).toBe('wrap');
  expect(await style(s, 'alignItems')).toBe('center');
  const tops = await s.locator('div').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBeGreaterThan(1);
});
