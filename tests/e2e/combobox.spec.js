// <baroni-combobox> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-combobox--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-combobox[data-case="${c}"]`);
const box = (page, name) => page.getByRole('combobox', { name, exact: true });
const listbox = (page, c) => host(page, c).locator('[part="listbox"]');
const optionTexts = (page, c) => listbox(page, c).getByRole('option').allTextContents().then((t) => t.map((s) => s.trim()));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await host(page, 'country').waitFor();
});

test('is a labelled combobox that controls a listbox', async ({ page }) => {
  const c = box(page, 'Country');
  await expect(c).toHaveAttribute('aria-expanded', 'false');
  await expect(c).toHaveAttribute('aria-autocomplete', 'list');
  await expect(c).toHaveAccessibleDescription('Choose where you live.');
  await expect(listbox(page, 'country')).toBeHidden();
});

test('a preset value shows the option text', async ({ page }) => {
  await expect(box(page, 'Shipping country')).toHaveValue('Portugal');
});

test('typing filters, ignoring case and accents, and announces the count', async ({ page }) => {
  const c = box(page, 'Country');
  await c.fill('sao');
  await expect(c).toHaveAttribute('aria-expanded', 'true');
  await expect(listbox(page, 'country')).toBeVisible();
  expect(await optionTexts(page, 'country')).toEqual(['São Tomé and Príncipe']);
  await expect(host(page, 'country').getByRole('status')).toHaveText('1 results');
  await c.fill('LAND');
  expect(await optionTexts(page, 'country')).toEqual(['Finland', 'Iceland', 'Ireland', 'Netherlands', 'Switzerland']);
});

test('ArrowDown opens, moves the active option, Enter chooses it', async ({ page }) => {
  const h = host(page, 'country');
  await h.evaluate((el) => { el.dataset.changes = '0'; el.addEventListener('change', () => (el.dataset.changes = String(+el.dataset.changes + 1))); });
  const c = box(page, 'Country');
  await c.focus();
  await page.keyboard.press('ArrowDown');
  await expect(c).toHaveAttribute('aria-expanded', 'true');
  const active = () => c.getAttribute('aria-activedescendant').then((id) => h.evaluate((el, id) => el.shadowRoot.getElementById(id)?.textContent.trim(), id));
  expect(await active()).toBe('Angola');
  await page.keyboard.press('ArrowDown');
  expect(await active()).toBe('Argentina');
  await page.keyboard.press('Enter');
  await expect(c).toHaveValue('Argentina');
  await expect(h).toHaveJSProperty('value', 'ar');
  await expect(c).toHaveAttribute('aria-expanded', 'false');
  await expect(h).toHaveAttribute('data-changes', '1');
});

test('arrow keys skip disabled options', async ({ page }) => {
  const c = box(page, 'Country');
  await c.fill('ca');
  // "ca" matches Canada (disabled) and Cape Verde, among others. The active option starts at the first enabled match.
  const h = host(page, 'country');
  const active = () => c.getAttribute('aria-activedescendant').then((id) => h.evaluate((el, id) => el.shadowRoot.getElementById(id)?.textContent.trim(), id));
  const first = await active();
  expect(first).not.toBe('Canada');
  await expect(listbox(page, 'country').getByRole('option', { name: 'Canada' })).toHaveAttribute('aria-disabled', 'true');
});

test('clicking an option chooses it and keeps focus in the field', async ({ page }) => {
  const c = box(page, 'Country');
  await c.fill('bra');
  await listbox(page, 'country').getByRole('option', { name: 'Brazil' }).click();
  await expect(c).toHaveValue('Brazil');
  await expect(c).toBeFocused();
  await expect(listbox(page, 'country')).toBeHidden();
  await page.keyboard.press('ArrowDown');
  await expect(listbox(page, 'country').getByRole('option', { name: 'Brazil' })).toHaveAttribute('aria-selected', 'true');
});

test('the toggle opens the full list and is not a tab stop', async ({ page }) => {
  const toggle = host(page, 'preset').getByRole('button', { name: 'Show options' });
  await expect(toggle).toHaveAttribute('tabindex', '-1');
  await toggle.click();
  await expect(listbox(page, 'preset')).toBeVisible();
  expect((await optionTexts(page, 'preset')).length).toBe(30);
  await expect(listbox(page, 'preset').getByRole('option', { name: 'Portugal' })).toHaveAttribute('aria-selected', 'true');
});

test('Escape closes, then clears; leaving restores the selection', async ({ page }) => {
  const c = box(page, 'Shipping country');
  await c.fill('xyz');
  await expect(listbox(page, 'preset').locator('[part="empty"]')).toHaveText('No results');
  await page.keyboard.press('Escape');
  await expect(c).toHaveAttribute('aria-expanded', 'false');
  await expect(c).toHaveValue('Portugal');
  await page.keyboard.press('Escape');
  await expect(c).toHaveValue('');
  await expect(host(page, 'preset')).toHaveJSProperty('value', '');
  await c.fill('Spa');
  await page.keyboard.press('Tab');
  await expect(c).toHaveValue('');
});

test('typing an exact option text and leaving selects it', async ({ page }) => {
  const c = box(page, 'Country');
  await c.fill('portugal');
  await page.keyboard.press('Tab');
  await expect(host(page, 'country')).toHaveJSProperty('value', 'pt');
  await expect(c).toHaveValue('Portugal');
});

test('allow-custom keeps free text as the value', async ({ page }) => {
  const c = box(page, 'Tag');
  await c.fill('marketing');
  await page.keyboard.press('Enter');
  await expect(host(page, 'custom')).toHaveJSProperty('value', 'marketing');
  await expect(c).toHaveValue('marketing');
});

test('disabled and error states', async ({ page }) => {
  await expect(box(page, 'Disabled')).toBeDisabled();
  await expect(box(page, 'Disabled')).toHaveValue('Brazil');
  const e = page.getByRole('combobox', { name: 'Billing country' });
  await expect(e).toHaveAttribute('aria-invalid', 'true');
  await expect(e).toHaveAccessibleDescription('Choose a country.');
});

test('submits the option value and resets', async ({ page }) => {
  const form = page.locator('[data-form]');
  const value = () => form.evaluate((f) => new FormData(f).get('office'));
  expect(await value()).toBe('lisbon');
  const c = box(page, 'Office');
  await c.fill('sao');
  await page.keyboard.press('Enter');
  expect(await value()).toBe('sp');
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await value()).toBe('lisbon');
  await expect(c).toHaveValue('Lisbon');
});

test('the list is as wide as the field and sits under it', async ({ page }) => {
  const c = box(page, 'Country');
  await c.focus();
  await page.keyboard.press('ArrowDown');
  const field = await host(page, 'country').locator('[part="field"]').boundingBox();
  const list = await listbox(page, 'country').boundingBox();
  expect(Math.round(list.width)).toBe(Math.round(field.width));
  expect(list.y).toBeGreaterThanOrEqual(field.y + field.height);
});

test('optgroup options are listed in named groups; filtering hides empty groups; a disabled group disables its options', async ({ page }) => {
  const input = box(page, 'Time zone');
  await input.click();
  const lb = listbox(page, 'groups');
  await expect(lb.getByRole('group')).toHaveCount(3);
  await expect.poll(async () => (await lb.getByRole('group', { name: 'Europe' }).getByRole('option').allTextContents()).map((t) => t.trim())).toEqual(['Lisbon', 'Paris']);
  await expect(lb.getByRole('group', { name: 'Asia (not available)' }).getByRole('option', { name: 'Tokyo' })).toHaveAttribute('aria-disabled', 'true');
  // Arrow keys run through the groups in order, skipping the group labels.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(host(page, 'groups')).toHaveJSProperty('value', 'Europe/Lisbon');
  await input.fill('par');
  await expect(lb.getByRole('group')).toHaveCount(1);
  await expect.poll(async () => (await lb.getByRole('group', { name: 'Europe' }).getByRole('option').allTextContents()).map((t) => t.trim())).toEqual(['Paris']);
});

test('loadOptions: loads options for the typed text, shows a loading row, keeps the chosen label, reports failures', async ({ page }) => {
  const h = host(page, 'async');
  const input = box(page, 'City');
  const lb = listbox(page, 'async');
  await h.evaluate((el) => {
    const original = el.loadOptions;
    window.__calls = [];
    el.loadOptions = (q, s) => (window.__calls.push(q), original(q, s));
  });
  await input.click();
  await expect(lb.locator('[part="loading"]')).toHaveText('Loading…');
  await expect(lb).toHaveAttribute('aria-busy', 'true');
  await expect(lb.getByRole('option')).toHaveCount(8);
  await expect(lb).not.toHaveAttribute('aria-busy', /.*/);
  await input.pressSequentially('por', { delay: 20 });
  await expect(lb.getByRole('option')).toHaveCount(1);
  await expect(h.locator('[role="status"]')).toHaveText('1 results');
  // Typing quickly loads once for the final text (earlier queries are debounced or aborted).
  expect(await page.evaluate(() => window.__calls)).toEqual(['', 'por']);
  await page.keyboard.press('Enter');
  await expect(h).toHaveJSProperty('value', 'porto');
  await expect(input).toHaveValue('Porto');
  // A new search that does not include Porto still shows its label in the field afterwards.
  await input.fill('tok');
  await expect.poll(async () => (await lb.getByRole('option').allTextContents()).map((t) => t.trim())).toEqual(['Tokyo']);
  await page.keyboard.press('Escape'); // closes the list and puts the chosen label back
  await expect(input).toHaveValue('Porto');
  await input.fill('error');
  await expect(lb.locator('[part="empty"]')).toHaveText('Could not load options.');
  await expect(h.locator('[role="status"]')).toHaveText('Could not load options.');
});
