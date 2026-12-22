// <baroni-tree-item> states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tree-item--overview&viewMode=story&globals=theme:light';
const item = (page, k) => page.locator(`baroni-tree-item[data-k="${k}"]`);
const row = (page, k) => item(page, k).locator('[part="row"]').first();

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await item(page, 'expanded').waitFor();
});

test('nested items are indented by level', async ({ page }) => {
  const pad = (k) => row(page, k).evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
  expect(await pad('selected')).toBeGreaterThan(await pad('expanded'));
});

test('the chevron shows only on items with children and rotates when expanded', async ({ page }) => {
  await expect(item(page, 'leaf').locator('[part="toggle"] svg')).toHaveCount(0);
  const t = (k) => item(page, k).locator('[part="toggle"] svg').first().evaluate((el) => getComputedStyle(el).transform);
  expect(await t('collapsed')).not.toBe(await t('expanded'));
});

test('selected and disabled rows have their own colors', async ({ page }) => {
  const style = (k) => row(page, k).evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }));
  const leaf = await style('leaf');
  const selected = await style('selected');
  const disabled = await style('disabled');
  expect(selected.bg).not.toBe(leaf.bg);
  expect(disabled.color).not.toBe(leaf.color);
});

test('long labels are cut with an ellipsis and keep the full accessible name', async ({ page }) => {
  const label = item(page, 'leaf').locator('[part="label"]');
  expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(item(page, 'leaf')).toHaveAccessibleName('A very long label that does not fit in the row');
});

test('keyboard focus shows a focus ring on the row', async ({ page }) => {
  await page.keyboard.press('Tab');
  const focused = page.locator('baroni-tree-item:focus');
  await expect(focused).toHaveCount(1);
  expect(await focused.locator('[part="row"]').first().evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = item(page, 'expanded').locator('[part="toggle"] svg').first();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
