// <baroni-calendar> behavior in the built Storybook (WAI-ARIA date grid).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-calendar--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-calendar[data-case="${c}"]`);
const cell = (page, c, iso) => host(page, c).locator(`[part="day"][data-date="${iso}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await host(page, 'basic').waitFor();
});

test('is a grid named by the month, with full-date day names and the selected day', async ({ page }) => {
  const grid = host(page, 'basic').getByRole('grid', { name: 'December 2026' });
  await expect(grid).toBeVisible();
  const d = grid.getByRole('gridcell', { name: 'Tuesday, December 22, 2026' });
  await expect(d).toHaveAttribute('aria-selected', 'true');
  await expect(d).toHaveAttribute('tabindex', '0');
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
  await expect(grid.getByRole('columnheader').first()).toHaveAccessibleName('Sunday');
});

test('arrow keys, Home/End and Page Up/Down move the tab stop', async ({ page }) => {
  await cell(page, 'basic', '2026-12-22').focus();
  await page.keyboard.press('ArrowRight');
  await expect(cell(page, 'basic', '2026-12-23')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(cell(page, 'basic', '2026-12-30')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(cell(page, 'basic', '2026-12-27')).toBeFocused();
  await page.keyboard.press('End');
  await expect(cell(page, 'basic', '2027-01-02')).toBeFocused();
  await expect(host(page, 'basic').locator('[part="title"]')).toHaveText('January 2027');
  await page.keyboard.press('PageUp');
  await expect(cell(page, 'basic', '2026-12-02')).toBeFocused();
  await page.keyboard.press('Shift+PageDown');
  await expect(cell(page, 'basic', '2027-12-02')).toBeFocused();
});

test('Enter picks the focused day and fires change; a click picks too', async ({ page }) => {
  const h = host(page, 'basic');
  await h.evaluate((el) => {
    el.dataset.changes = '';
    el.addEventListener('change', () => (el.dataset.changes += el.value + ';'));
  });
  await cell(page, 'basic', '2026-12-22').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(cell(page, 'basic', '2026-12-21')).toHaveAttribute('aria-selected', 'true');
  await cell(page, 'basic', '2026-12-05').click();
  await expect(h).toHaveAttribute('data-changes', '2026-12-21;2026-12-05;');
});

test('month buttons change the month without moving focus and disable at min/max', async ({ page }) => {
  const h = host(page, 'basic');
  await h.getByRole('button', { name: 'Next month' }).click();
  await expect(h.locator('[part="title"]')).toHaveText('January 2027');
  await expect(h.getByRole('button', { name: 'Next month' })).toBeFocused();
  const r = host(page, 'range');
  await expect(r.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  await expect(r.getByRole('button', { name: 'Next month' })).toBeDisabled();
});

test('days outside min/max are disabled, not picked, and the keyboard stops at the range', async ({ page }) => {
  const r = host(page, 'range');
  await expect(cell(page, 'range', '2026-12-04')).toHaveAttribute('aria-disabled', 'true');
  // Playwright waits for aria-disabled elements to become enabled, so dispatch the click directly.
  await cell(page, 'range', '2026-12-04').dispatchEvent('click');
  expect(await r.evaluate((el) => el.value)).toBe('2026-12-10');
  await cell(page, 'range', '2026-12-10').focus();
  await page.keyboard.press('PageDown');
  await expect(cell(page, 'range', '2026-12-20')).toBeFocused();
});

test('first-day and the page language set the columns and names', async ({ page }) => {
  await expect(host(page, 'range').getByRole('columnheader').first()).toHaveAccessibleName('Monday');
  const pt = host(page, 'ptbr');
  await expect(pt.locator('[part="title"]')).toHaveText(/fevereiro de 2026/i);
  await expect(pt.getByRole('button', { name: 'Próximo mês' })).toBeVisible();
  await expect(pt.getByRole('gridcell', { name: /14 de fevereiro de 2026/ })).toHaveAttribute('aria-selected', 'true');
});

test('months="2" shows two named grids; arrows cross months with one tab stop; month buttons move both', async ({ page }) => {
  const h = host(page, 'two');
  await expect(h.getByRole('grid')).toHaveCount(2);
  await expect(h.getByRole('grid', { name: 'December 2026' })).toBeVisible();
  await expect(h.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  await expect(h.locator('[part="day"][tabindex="0"]')).toHaveCount(1);
  await cell(page, 'two', '2026-12-30').click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(cell(page, 'two', '2027-01-01')).toBeFocused();
  await expect(h.getByRole('grid', { name: 'December 2026' })).toBeVisible(); // no slide while the day is shown
  await h.getByRole('button', { name: 'Next month' }).click();
  await expect(h.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  await expect(h.getByRole('grid', { name: 'February 2027' })).toBeVisible();
  await expect(h.getByRole('button', { name: 'Previous month' })).toHaveCount(1);
  // Moving past the last month slides the months by one.
  await cell(page, 'two', '2027-02-27').click();
  await page.keyboard.press('ArrowDown');
  await expect(cell(page, 'two', '2027-03-06')).toBeFocused();
  await expect(h.getByRole('grid', { name: 'March 2027' })).toBeVisible();
  await expect(h.getByRole('grid', { name: 'February 2027' })).toBeVisible();
});

test('horizontal arrow keys move by one day in the mirrored direction in RTL', async ({ page }) => {
  await host(page, 'basic').evaluate((el) => (el.dir = 'rtl'));
  await cell(page, 'basic', '2026-12-22').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(page, 'basic', '2026-12-23')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cell(page, 'basic', '2026-12-22')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cell(page, 'basic', '2026-12-21')).toBeFocused();
});

test('previous and next month icons mirror in RTL', async ({ page }) => {
  const h = host(page, 'basic');
  const transforms = () => h.evaluate((el) =>
    ['prev', 'next'].map((part) => getComputedStyle(el.shadowRoot.querySelector(`[part="${part}"] baroni-icon`)).transform),
  );
  expect(await transforms()).toEqual(['none', 'none']);
  await h.evaluate((el) => (el.dir = 'rtl'));
  expect(await transforms()).toEqual(['matrix(-1, 0, 0, 1, 0, 0)', 'matrix(-1, 0, 0, 1, 0, 0)']);
});
