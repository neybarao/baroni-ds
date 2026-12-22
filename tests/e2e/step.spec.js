// <baroni-step> states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-step--overview&viewMode=story&globals=theme:light';
const step = (page, k) => page.locator(`baroni-step[data-k="${k}"]`);
const indicator = (page, k) => step(page, k).locator('[part="indicator"]');

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await step(page, 'current').waitFor();
});

test('each state shows different indicator content: check, number, exclamation, number', async ({ page }) => {
  await expect(indicator(page, 'complete').locator('svg')).toHaveCount(1);
  await expect(indicator(page, 'current')).toHaveText('2');
  await expect(indicator(page, 'error').locator('svg')).toHaveCount(1);
  await expect(indicator(page, 'upcoming')).toHaveText('4');
});

test('each state has its own indicator colors', async ({ page }) => {
  const bg = (k) => indicator(page, k).evaluate((el) => getComputedStyle(el).backgroundColor);
  const all = await Promise.all(['complete', 'current', 'error', 'upcoming'].map(bg));
  expect(new Set(all).size).toBe(4);
});

test('the description is shown under the label', async ({ page }) => {
  const d = step(page, 'current').locator('[part="description"]');
  await expect(d).toHaveText('In progress');
  const label = await step(page, 'current').locator('[part="label"]').boundingBox();
  expect((await d.boundingBox()).y).toBeGreaterThan(label.y);
});

test('a link step shows a focus ring', async ({ page }) => {
  await page.keyboard.press('Tab');
  const link = step(page, 'complete').getByRole('link');
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});
