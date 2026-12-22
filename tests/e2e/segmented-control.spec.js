// <baroni-segmented-control> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-segmented-control--overview&viewMode=story&globals=theme:light';
// The radios are slotted light-DOM children, so query them from the host (the radiogroup lives in its shadow root).
const group = (page, name) => page.locator(`baroni-segmented-control[label="${name}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-segment').first().waitFor();
});

test('is a named radio group with the value checked', async ({ page }) => {
  await expect(page.getByRole('radiogroup', { name: 'Period' })).toBeVisible();
  const g = group(page, 'Period');
  await expect(g.getByRole('radio')).toHaveCount(4);
  await expect(g.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
  await expect(g.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'false');
});

test('defaults to the first segment when no value is set', async ({ page }) => {
  await expect(group(page, 'View').getByRole('radio', { name: 'List' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-case="view"]')).toHaveAttribute('value', 'list');
});

test('only the selected segment is a tab stop', async ({ page }) => {
  const g = group(page, 'Period');
  await expect(g.getByRole('radio', { name: 'Week' })).toHaveAttribute('tabindex', '0');
  for (const n of ['Day', 'Year']) await expect(g.getByRole('radio', { name: n })).toHaveAttribute('tabindex', '-1');
});

test('click selects and fires change', async ({ page }) => {
  const c = page.locator('[data-case="period"]');
  await c.evaluate((el) => { el.dataset.changes = '0'; el.addEventListener('change', () => (el.dataset.changes = String(+el.dataset.changes + 1))); });
  await group(page, 'Period').getByRole('radio', { name: 'Day' }).click();
  await expect(c).toHaveAttribute('value', 'day');
  await expect(c).toHaveAttribute('data-changes', '1');
  await expect(group(page, 'Period').getByRole('radio', { name: 'Day' })).toBeFocused();
});

test('arrow keys move and select, skipping disabled, and wrap', async ({ page }) => {
  const c = page.locator('[data-case="period"]');
  await group(page, 'Period').getByRole('radio', { name: 'Week' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(c).toHaveAttribute('value', 'year');
  await expect(group(page, 'Period').getByRole('radio', { name: 'Year' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(c).toHaveAttribute('value', 'day');
  await page.keyboard.press('ArrowLeft');
  await expect(c).toHaveAttribute('value', 'year');
});

test('arrow keys mirror in RTL', async ({ page }) => {
  const c = page.locator('[data-case="period"]');
  await c.evaluate((el) => (el.dir = 'rtl'));
  await group(page, 'Period').getByRole('radio', { name: 'Week' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(c).toHaveAttribute('value', 'year');
});

test('heights follow the control sizes', async ({ page }) => {
  for (const [s, h] of [['sm', 32], ['md', 40], ['lg', 48]]) {
    const box = await page.locator(`[data-size="${s}"]`).boundingBox();
    expect(Math.round(box.height)).toBe(h);
  }
});

test('submits with the form and resets to the initial value', async ({ page }) => {
  const form = page.locator('[data-form]');
  const value = () => form.evaluate((f) => new FormData(f).get('theme'));
  expect(await value()).toBe('light');
  await group(page, 'Theme').getByRole('radio', { name: 'Dark' }).click();
  expect(await value()).toBe('dark');
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await value()).toBe('light');
  await expect(group(page, 'Theme').getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true');
});

test('full-width segments share the width', async ({ page }) => {
  const widths = await group(page, 'Theme').getByRole('radio').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
});

test('disabled control takes no clicks and no tab stop', async ({ page }) => {
  const c = page.locator('[data-case="disabled"]');
  await group(page, 'Disabled').getByRole('radio', { name: 'Two' }).click({ force: true });
  await expect(c).toHaveAttribute('value', 'a');
  for (const n of ['One', 'Two']) await expect(group(page, 'Disabled').getByRole('radio', { name: n })).toHaveAttribute('tabindex', '-1');
});
