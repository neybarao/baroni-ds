// <baroni-select> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-select--overview&viewMode=story&globals=theme:light';
const field = (page, state) => page.locator(`baroni-select[data-state="${state}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-select').first().waitFor();
});

test('the label names the select, options are copied and the placeholder shows', async ({ page }) => {
  const select = page.getByRole('combobox', { name: 'Default' });
  await expect(select).toHaveAccessibleDescription('Help text');
  await expect(select).toHaveValue('');
  expect(await select.evaluate((s) => [...s.options].map((o) => o.textContent))).toEqual(['Choose a country', 'Brazil', 'Portugal', 'United States']);
  await expect(page.getByRole('combobox', { name: 'Filled' })).toHaveValue('pt');
});

test('choosing an option updates the value and fires change', async ({ page }) => {
  const el = field(page, 'default');
  await el.evaluate((n) => {
    window.events = 0;
    n.addEventListener('change', () => window.events++);
  });
  await page.getByRole('combobox', { name: 'Default' }).selectOption('br');
  expect(await el.evaluate((n) => n.value)).toBe('br');
  expect(await page.evaluate(() => window.events)).toBe(1);
});

test('options added later are picked up; optgroups work', async ({ page }) => {
  const el = field(page, 'default');
  await el.evaluate((n) => n.insertAdjacentHTML('beforeend', '<option value="jp">Japan</option>'));
  await expect(page.getByRole('combobox', { name: 'Default' }).locator('option[value="jp"]')).toHaveCount(1);
  expect(await field(page, 'groups').evaluate((n) => n.shadowRoot.querySelectorAll('optgroup').length)).toBe(2);
});

test('error text marks it invalid; disabled is disabled', async ({ page }) => {
  const select = page.getByRole('combobox', { name: 'Plan' });
  await expect(select).toHaveAttribute('aria-invalid', 'true');
  await expect(select).toHaveAccessibleDescription('Choose a plan to continue.');
  await expect(page.getByRole('combobox', { name: 'Disabled' })).toBeDisabled();
});

test('heights follow the size tokens', async ({ page }) => {
  const heights = await page.$$eval('baroni-select[data-size]', (els) => els.map((el) => el.shadowRoot.querySelector('[part="field"]').getBoundingClientRect().height));
  expect(heights).toEqual([32, 40, 48]);
});

test('works in a form: required, submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('');
  await form.getByRole('combobox', { name: /^Country/ }).selectOption('pt');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"country":"pt"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(form.getByRole('combobox', { name: /^Country/ })).toHaveValue('');
});

test('the chevron sits at the inline end of the field, on the left in RTL', async ({ page }) => {
  const h = field(page, 'default');
  await h.evaluate((el) => (el.dir = 'rtl'));
  const chevron = await h.locator('[part="chevron"]').boundingBox();
  const box = await h.locator('[part="field"]').boundingBox();
  expect(chevron.x - box.x).toBeLessThan(box.x + box.width - chevron.x - chevron.width);
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = field(page, 'default').locator('[part="field"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
