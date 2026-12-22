// <baroni-date-range-picker> and the range mode of <baroni-calendar> in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-date-range-picker--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-date-range-picker[data-case="${c}"]`);
const isOpen = (loc) => loc.evaluate((el) => el.shadowRoot.querySelector('[part="popup"]').matches(':popover-open'));
const cell = (loc, iso) => loc.locator(`[part="day"][data-date="${iso}"]`);
const range = (loc) => loc.evaluate((el) => [el.start, el.end]);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await host(page, 'stay').waitFor();
});

test('is a group with named start and end inputs showing the page language format', async ({ page }) => {
  const g = host(page, 'stay').getByRole('group', { name: 'Stay' });
  await expect(g.getByRole('textbox', { name: 'Start date' })).toHaveValue('12/22/2026');
  await expect(g.getByRole('textbox', { name: 'End date' })).toHaveValue('12/27/2026');
  await expect(g.getByRole('button', { name: 'Choose dates, 12/22/2026 – 12/27/2026' })).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(host(page, 'ptbr').getByRole('textbox', { name: 'Data inicial' })).toHaveValue('02/03/2026');
});

test('the calendar shows the range selected and opens on the start day', async ({ page }) => {
  const h = host(page, 'stay');
  await h.getByRole('button', { name: /Choose dates/ }).click();
  expect(await isOpen(h)).toBe(true);
  await expect(cell(h, '2026-12-22')).toBeFocused();
  for (const d of ['2026-12-22', '2026-12-24', '2026-12-27']) await expect(cell(h, d)).toHaveAttribute('aria-selected', 'true');
  await expect(cell(h, '2026-12-28')).toHaveAttribute('aria-selected', 'false');
  await expect(cell(h, '2026-12-24')).toHaveAttribute('data-in-range', '');
});

test('two picks set a new range (in either order), close and return focus', async ({ page }) => {
  const h = host(page, 'stay');
  await h.evaluate((el) => {
    el.dataset.changes = '0';
    el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes) + 1)));
  });
  await h.getByRole('button', { name: /Choose dates/ }).click();
  await page.keyboard.press('ArrowRight'); // 23
  await page.keyboard.press('ArrowRight'); // 24
  await page.keyboard.press('Enter'); // start = 24
  expect(await isOpen(h)).toBe(true);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft'); // 21, before the start
  await expect(cell(h, '2026-12-22')).toHaveAttribute('data-in-range', '');
  await page.keyboard.press('Enter');
  await expect.poll(() => isOpen(h)).toBe(false);
  expect(await range(h)).toEqual(['2026-12-21', '2026-12-24']);
  await expect(h).toHaveAttribute('data-changes', '1');
  await expect(h.getByRole('button', { name: /Choose dates, 12\/21\/2026 – 12\/24\/2026/ })).toBeFocused();
});

test('clicks pick the range; Escape after one pick keeps the old range', async ({ page }) => {
  const h = host(page, 'empty');
  await h.getByRole('button', { name: /Choose dates/ }).click();
  await cell(h, '2026-12-10').click();
  await cell(h, '2026-12-15').click();
  await expect.poll(() => isOpen(h)).toBe(false);
  expect(await range(h)).toEqual(['2026-12-10', '2026-12-15']);
  await h.getByRole('button', { name: /Choose dates/ }).click();
  await cell(h, '2026-12-20').click();
  await page.keyboard.press('Escape');
  expect(await range(h)).toEqual(['2026-12-10', '2026-12-15']);
  await h.getByRole('button', { name: /Choose dates/ }).click();
  await expect(cell(h, '2026-12-20')).toHaveAttribute('aria-selected', 'false');
  await expect(cell(h, '2026-12-12')).toHaveAttribute('aria-selected', 'true');
});

test('typed dates are read; bad text, out of range and wrong order show messages', async ({ page }) => {
  const h = host(page, 'empty');
  const start = h.getByRole('textbox', { name: 'Start date' });
  const end = h.getByRole('textbox', { name: 'End date' });
  await start.fill('12/8/2026');
  await start.press('Tab');
  await end.fill('12/6/2026');
  await end.press('Enter');
  expect(await range(h)).toEqual(['2026-12-08', '2026-12-06']);
  await expect(start).toHaveAccessibleDescription(/The end date must be on or after the start date\./);
  await end.fill('12/30/2026');
  await end.press('Enter');
  await expect(end).toHaveAccessibleDescription(/Enter dates in the allowed range\./);
  expect(await h.evaluate((el) => el.validity.rangeOverflow)).toBe(true);
  await end.fill('soon');
  await end.press('Enter');
  await expect(end).toHaveAttribute('aria-invalid', 'true');
  expect(await h.evaluate((el) => el.validity.badInput)).toBe(true);
});

test('disabled and error states', async ({ page }) => {
  await expect(host(page, 'disabled').getByRole('button', { name: /Choose dates/ })).toBeDisabled();
  const e = host(page, 'error').getByRole('textbox', { name: 'Start date' });
  await expect(e).toHaveAccessibleDescription('No flights on these dates.');
});

test('in a form: two entries, required needs both, reset restores', async ({ page }) => {
  const form = page.locator('form[data-form]');
  const h = form.locator('baroni-date-range-picker');
  expect(await form.evaluate((f) => new FormData(f).getAll('leave'))).toEqual(['2026-12-24', '2026-12-31']);
  await h.getByRole('textbox', { name: 'End date' }).fill('');
  await h.getByRole('textbox', { name: 'End date' }).press('Tab');
  expect(await h.evaluate((el) => el.validity.valueMissing)).toBe(true);
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(h.getByRole('textbox', { name: 'End date' })).toHaveValue('12/31/2026');
});

test('the popup shows two months by default, starting on the start month', async ({ page }) => {
  const h = host(page, 'stay');
  await h.getByRole('button', { name: /Choose dates/ }).click();
  const dialog = h.getByRole('dialog');
  await expect(dialog.getByRole('grid')).toHaveCount(2);
  await expect(dialog.getByRole('grid', { name: 'December 2026' })).toBeVisible();
  await expect(dialog.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  // A range can end in the second month.
  await cell(h, '2027-01-03').click();
  await cell(h, '2027-01-08').click();
  expect(await range(h)).toEqual(['2027-01-03', '2027-01-08']);
});

test('the first of two months sits on the right and horizontal arrow keys mirror in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const h = host(page, 'stay');
  await h.getByRole('button', { name: /Choose dates/ }).click();
  const dialog = h.getByRole('dialog');
  const december = await dialog.getByRole('grid', { name: 'December 2026' }).boundingBox();
  const january = await dialog.getByRole('grid', { name: 'January 2027' }).boundingBox();
  expect(december.x).toBeGreaterThanOrEqual(january.x + january.width);
  await expect(cell(h, '2026-12-22')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(h, '2026-12-23')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cell(h, '2026-12-22')).toBeFocused();
});
