// <baroni-multi-select> behavior in the built Storybook (WAI-ARIA combobox, multiselectable listbox).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-multi-select--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-multi-select[data-case="${c}"]`);
const values = (loc) => loc.evaluate((el) => el.values);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await host(page, 'skills').waitFor();
});

test('shows selected options as tags and describes the field with them', async ({ page }) => {
  const h = host(page, 'skills');
  expect(await values(h)).toEqual(['design-systems', 'research']);
  await expect(h.getByRole('list').getByRole('listitem')).toHaveCount(2);
  await expect(h.getByRole('button', { name: 'Remove Design systems' })).toBeVisible();
  const box = h.getByRole('combobox', { name: 'Skills' });
  await expect(box).toHaveAccessibleDescription(/Selected: Design systems, Research/);
});

test('arrows and Enter choose several options without closing the list', async ({ page }) => {
  const h = host(page, 'empty');
  await h.evaluate((el) => {
    el.dataset.changes = '0';
    el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes) + 1)));
  });
  const box = h.getByRole('combobox');
  await box.focus();
  await page.keyboard.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  await expect(h.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  expect(await values(h)).toEqual(['accessibility', 'copywriting']);
  await expect(h.getByRole('option', { name: 'Copywriting' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  expect(await values(h)).toEqual(['accessibility']);
  await expect(h).toHaveAttribute('data-changes', '3');
  await expect(h.getByRole('status')).toHaveText('Copywriting removed');
  await page.keyboard.press('Escape');
  await expect(box).toHaveAttribute('aria-expanded', 'false');
});

test('typing filters, Enter picks the first match and clears the text', async ({ page }) => {
  const h = host(page, 'empty');
  const box = h.getByRole('combobox');
  await box.fill('typo');
  await expect(h.getByRole('option')).toHaveCount(1);
  await expect(h.getByRole('status')).toHaveText('1 results');
  await page.keyboard.press('Enter');
  await expect(box).toHaveValue('');
  expect(await values(h)).toEqual(['typography']);
  await box.fill('zzz');
  await expect(h.locator('[part="empty"]')).toHaveText('No results');
  await expect(h.getByRole('status')).toHaveText('No results');
});

test('clicking options toggles them and keeps focus in the input', async ({ page }) => {
  const h = host(page, 'empty');
  await h.getByRole('button', { name: 'Show options' }).click();
  await h.getByRole('option', { name: 'Motion' }).click();
  await h.getByRole('option', { name: 'Research' }).click();
  expect(await values(h)).toEqual(['motion', 'research']);
  await expect(h.getByRole('combobox')).toBeFocused();
});

test('tags remove with their button and Backspace removes the last one', async ({ page }) => {
  const h = host(page, 'skills');
  await h.getByRole('button', { name: 'Remove Design systems' }).click();
  expect(await values(h)).toEqual(['research']);
  await expect(h.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Backspace');
  expect(await values(h)).toEqual([]);
  await expect(h.getByRole('list')).toHaveCount(0);
});

test('disabled and error states', async ({ page }) => {
  await expect(host(page, 'disabled').getByRole('combobox')).toBeDisabled();
  const e = host(page, 'error').getByRole('combobox');
  await expect(e).toHaveAttribute('aria-invalid', 'true');
  await expect(e).toHaveAccessibleDescription('Choose at least one reviewer.');
});

test('in a form: one entry per value, required when empty, reset restores the selected options', async ({ page }) => {
  const form = page.locator('form[data-form]');
  const h = form.locator('baroni-multi-select');
  expect(await form.evaluate((f) => new FormData(f).getAll('tags'))).toEqual(['typography']);
  await h.getByRole('combobox').fill('motion');
  await page.keyboard.press('Enter');
  expect(await form.evaluate((f) => new FormData(f).getAll('tags'))).toEqual(['typography', 'motion']);
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  expect(await h.evaluate((el) => el.validity.valueMissing)).toBe(true);
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await values(h)).toEqual(['typography']);
});

test('optgroup options are listed in named groups', async ({ page }) => {
  const h = page.locator('baroni-multi-select[data-case="groups"]');
  await h.getByRole('combobox', { name: 'Tools' }).click();
  const lb = h.locator('[part="listbox"]');
  await expect.poll(async () => (await lb.getByRole('group', { name: 'Design' }).getByRole('option').allTextContents()).map((t) => t.trim())).toEqual(['Figma', 'Penpot']);
  await expect(lb.getByRole('option', { name: 'Figma' })).toHaveAttribute('aria-selected', 'true');
  await lb.getByRole('group', { name: 'Code' }).getByRole('option', { name: 'Zed' }).click();
  expect(await h.evaluate((el) => el.values)).toEqual(['Figma', 'Zed']);
});
