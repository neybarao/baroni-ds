// <baroni-command-item> states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-command-item--overview&viewMode=story&globals=theme:light';
const item = (page, k) => page.locator(`baroni-command-item[data-k="${k}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await item(page, 'default').waitFor();
});

test('is an option; active has aria-selected and a background; disabled has aria-disabled', async ({ page }) => {
  await expect(page.getByRole('option', { name: 'Go to home' })).toHaveAttribute('aria-selected', 'false');
  await expect(item(page, 'active')).toHaveAttribute('aria-selected', 'true');
  await expect(item(page, 'disabled')).toHaveAttribute('aria-disabled', 'true');
  const bg = (k) => item(page, k).locator('[part="option"]').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg('active')).not.toBe(await bg('default'));
});

test('the shortcut is shown but not part of the name', async ({ page }) => {
  await expect(item(page, 'shortcut').locator('[part="shortcut"]')).toHaveText('⌘ ,');
  await expect(page.getByRole('option', { name: 'Open settings', exact: true })).toBeVisible();
});

test('value and search text', async ({ page }) => {
  expect(await item(page, 'plain').evaluate((el) => el.selectValue)).toBe('custom');
  expect(await item(page, 'default').evaluate((el) => el.selectValue)).toBe('Go to home');
  expect(await item(page, 'plain').evaluate((el) => el.searchText)).toContain('extra words');
});
