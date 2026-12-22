// <baroni-date-picker> behavior in the built Storybook (WAI-ARIA date picker dialog).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-date-picker--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-date-picker[data-case="${c}"]`);
const isOpen = (loc) => loc.evaluate((el) => el.shadowRoot.querySelector('[part="popup"]').matches(':popover-open'));
const cell = (loc, iso) => loc.locator(`[part="day"][data-date="${iso}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await host(page, 'start').waitFor();
});

test('shows the value in the page language and the button names the date', async ({ page }) => {
  const h = host(page, 'start');
  await expect(h.getByRole('textbox', { name: 'Start date' })).toHaveValue('12/22/2026');
  const b = h.getByRole('button', { name: 'Choose date, 12/22/2026' });
  await expect(b).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(b).toHaveAttribute('aria-expanded', 'false');
  await expect(host(page, 'ptbr').getByRole('textbox', { name: 'Data de nascimento' })).toHaveValue('15/03/1990');
});

test('the button opens the calendar on the selected day; picking fills the field, closes and returns focus', async ({ page }) => {
  const h = host(page, 'start');
  await h.evaluate((el) => {
    el.dataset.changes = '';
    el.addEventListener('change', () => (el.dataset.changes += el.value + ';'));
  });
  const b = h.getByRole('button', { name: /Choose date/ });
  await b.click();
  expect(await isOpen(h)).toBe(true);
  await expect(b).toHaveAttribute('aria-expanded', 'true');
  await expect(h.getByRole('dialog', { name: 'Choose date' })).toBeVisible();
  await expect(cell(h, '2026-12-22')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect.poll(() => isOpen(h)).toBe(false);
  await expect(h.getByRole('textbox')).toHaveValue('12/23/2026');
  await expect(h).toHaveAttribute('data-changes', '2026-12-23;');
  await expect(h.getByRole('button', { name: 'Choose date, 12/23/2026' })).toBeFocused();
});

test('Escape closes the calendar without changing the value; Tab stays in the popup', async ({ page }) => {
  const h = host(page, 'start');
  await h.getByRole('button', { name: /Choose date/ }).click();
  await page.keyboard.press('Tab');
  await expect(h.getByRole('button', { name: 'Previous month' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(h.getByRole('button', { name: 'Next month' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(cell(h, '2026-12-22')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect.poll(() => isOpen(h)).toBe(false);
  expect(await h.evaluate((el) => el.value)).toBe('2026-12-22');
  await expect(h.getByRole('button', { name: /Choose date/ })).toBeFocused();
});

test('Alt+Arrow Down in the field opens the calendar; an empty field opens on today', async ({ page }) => {
  const h = host(page, 'range');
  await h.getByRole('textbox').focus();
  await page.keyboard.press('Alt+ArrowDown');
  expect(await isOpen(h)).toBe(true);
  const focused = await h.evaluate((el) => el.shadowRoot.querySelector('baroni-calendar').shadowRoot.activeElement?.dataset.date);
  // Today, clamped to the Dec 5-20, 2026 range.
  const expected = await page.evaluate(() => {
    const n = new Date();
    const iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    return iso < '2026-12-05' ? '2026-12-05' : iso > '2026-12-20' ? '2026-12-20' : iso;
  });
  expect(focused).toBe(expected);
});

test('typed dates are read in the page language and committed with Enter', async ({ page }) => {
  const h = host(page, 'start');
  const input = h.getByRole('textbox');
  await input.fill('1/5/2027');
  await input.press('Enter');
  expect(await h.evaluate((el) => el.value)).toBe('2027-01-05');
  await expect(input).toHaveValue('01/05/2027');
  const pt = host(page, 'ptbr');
  const ptInput = pt.getByRole('textbox');
  await ptInput.fill('1/5/27');
  await ptInput.press('Tab');
  expect(await pt.evaluate((el) => el.value)).toBe('2027-05-01');
});

test('unreadable or out-of-range text stays with a message and blocks the form', async ({ page }) => {
  const pt = host(page, 'ptbr');
  const ptInput = pt.getByRole('textbox');
  await ptInput.fill('31/02/2026');
  await ptInput.press('Tab');
  await expect(ptInput).toHaveValue('31/02/2026');
  await expect(ptInput).toHaveAttribute('aria-invalid', 'true');
  await expect(ptInput).toHaveAccessibleDescription(/Digite uma data válida\./);
  expect(await pt.evaluate((el) => el.validity.badInput)).toBe(true);
  const r = host(page, 'range');
  const rInput = r.getByRole('textbox');
  await rInput.fill('12/25/2026');
  await rInput.press('Enter');
  await expect(rInput).toHaveAccessibleDescription(/Enter a date in the allowed range\./);
  expect(await r.evaluate((el) => el.validity.rangeOverflow)).toBe(true);
});

test('the calendar disables days outside min/max', async ({ page }) => {
  const r = host(page, 'range');
  await r.getByRole('button', { name: /Choose date/ }).click();
  await expect(cell(r, '2026-12-21')).toHaveAttribute('aria-disabled', 'true');
});

test('disabled fields cannot open; error text describes the field', async ({ page }) => {
  await expect(host(page, 'disabled').getByRole('button', { name: /Choose date/ })).toBeDisabled();
  const e = host(page, 'error').getByRole('textbox', { name: 'Check-in' });
  await expect(e).toHaveAttribute('aria-invalid', 'true');
  await expect(e).toHaveAccessibleDescription('The hotel is full on this date.');
});

test('in a form: submits the ISO date, required when empty, reset restores it', async ({ page }) => {
  const form = page.locator('form[data-form]');
  const h = form.locator('baroni-date-picker');
  expect(await form.evaluate((f) => new FormData(f).get('due'))).toBe('2026-12-31');
  await h.getByRole('textbox').fill('');
  await h.getByRole('textbox').press('Tab');
  expect(await h.evaluate((el) => el.validity.valueMissing)).toBe(true);
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(h.getByRole('textbox')).toHaveValue('12/31/2026');
});

test('the calendar mirrors horizontal arrow keys and month icons in RTL', async ({ page }) => {
  const h = host(page, 'start');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const b = h.getByRole('button', { name: /Choose date/ });
  await b.click();
  await expect(cell(h, '2026-12-22')).toBeFocused();
  const transforms = await h.locator('baroni-calendar').evaluate((el) =>
    ['prev', 'next'].map((part) => getComputedStyle(el.shadowRoot.querySelector(`[part="${part}"] baroni-icon`)).transform),
  );
  expect(transforms).toEqual(['matrix(-1, 0, 0, 1, 0, 0)', 'matrix(-1, 0, 0, 1, 0, 0)']);
  await page.keyboard.press('ArrowRight');
  await expect(cell(h, '2026-12-21')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(h, '2026-12-22')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(h, '2026-12-23')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => isOpen(h)).toBe(false);
  await expect(h.getByRole('textbox')).toHaveValue('12/23/2026');
  await expect(b).toBeFocused();
});
