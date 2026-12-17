// <baroni-text-field> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-text-field--overview&viewMode=story&globals=theme:light';
const field = (page, state) => page.locator(`baroni-text-field[data-state="${state}"]`);
const fieldStyle = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el.shadowRoot.querySelector('[part="field"]'))[p], prop);
const cssVar = (page, name) =>
  page.evaluate((n) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${n})`;
    document.body.append(probe);
    const v = getComputedStyle(probe).color;
    probe.remove();
    return v;
  }, name);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-text-field').first().waitFor();
});

test('the label names the input and help text describes it', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Default' });
  await expect(input).toBeVisible();
  await expect(input).toHaveAccessibleDescription('Help text');
});

test('typing updates the value and fires input and change', async ({ page }) => {
  const el = field(page, 'default');
  await el.evaluate((n) => {
    window.events = [];
    n.addEventListener('input', () => window.events.push('input'));
    n.addEventListener('change', () => window.events.push('change'));
  });
  await page.getByRole('textbox', { name: 'Default' }).fill('Hello');
  await page.keyboard.press('Tab');
  expect(await el.evaluate((n) => n.value)).toBe('Hello');
  expect(await page.evaluate(() => window.events)).toEqual(expect.arrayContaining(['input', 'change']));
});

test('focus draws the ring around the field box', async ({ page }) => {
  const el = field(page, 'default');
  await page.getByRole('textbox', { name: 'Default' }).focus();
  expect(await fieldStyle(el, 'outlineStyle')).toBe('solid');
  expect(await fieldStyle(el, 'outlineColor')).toBe(await cssVar(page, '--baroni-focus-ring-color'));
});

test('error text marks the field invalid, with words and an icon', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Username' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription('This username is taken. Try another one.');
  const el = field(page, 'error');
  expect(await fieldStyle(el, 'borderTopColor')).toBe(await cssVar(page, '--baroni-input-color-border-invalid'));
  expect(await el.evaluate((n) => n.checkValidity())).toBe(false);
});

test('required is announced and disabled is not editable', async ({ page }) => {
  await expect(page.getByRole('textbox', { name: 'Required (required)' })).toHaveAttribute('required', '');
  await expect(page.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: 'Read only' })).toHaveAttribute('readonly', '');
});

test('heights follow the size tokens', async ({ page }) => {
  const heights = await page.$$eval('baroni-text-field[data-size]', (els) => els.map((el) => el.shadowRoot.querySelector('[part="field"]').getBoundingClientRect().height));
  expect(heights).toEqual([32, 40, 48]);
});

test('works in a form: validation, submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('');
  await form.getByRole('textbox', { name: /^Name/ }).fill('Ada');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"name":"Ada","email":"ada@example.com"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(form.getByRole('textbox', { name: /^Name/ })).toHaveValue('');
});

test('slotted actions work', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
});
