// <baroni-number-field> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-number-field--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-number-field[data-case="${c}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await host(page, 'qty').waitFor();
});

test('is a labelled spinbutton with its range and help text', async ({ page }) => {
  const s = page.getByRole('spinbutton', { name: 'Quantity' });
  await expect(s).toHaveValue('1');
  await expect(s).toHaveAttribute('aria-valuenow', '1');
  await expect(s).toHaveAttribute('aria-valuemin', '1');
  await expect(s).toHaveAttribute('aria-valuemax', '10');
  await expect(s).toHaveAccessibleDescription('From 1 to 10.');
});

test('arrow keys, Page Up/Down, Home and End step within the range and fire change', async ({ page }) => {
  const h = host(page, 'qty');
  await h.evaluate((el) => {
    el.dataset.changes = '0';
    el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes) + 1)));
  });
  const s = page.getByRole('spinbutton', { name: 'Quantity' });
  await s.focus();
  await page.keyboard.press('ArrowUp');
  await expect(s).toHaveValue('2');
  await page.keyboard.press('PageUp');
  await expect(s).toHaveValue('10');
  await page.keyboard.press('ArrowUp');
  await expect(s).toHaveValue('10');
  await page.keyboard.press('Home');
  await expect(s).toHaveValue('1');
  await page.keyboard.press('End');
  await expect(s).toHaveValue('10');
  await page.keyboard.press('ArrowDown');
  await expect(s).toHaveValue('9');
  await expect(h).toHaveAttribute('data-changes', '5');
});

test('buttons step, keep focus in the input, are out of the tab order and disable at the ends', async ({ page }) => {
  const h = host(page, 'qty');
  const s = page.getByRole('spinbutton', { name: 'Quantity' });
  const dec = h.getByRole('button', { name: 'Decrease' });
  const inc = h.getByRole('button', { name: 'Increase' });
  await expect(dec).toBeDisabled();
  await expect(inc).toHaveAttribute('tabindex', '-1');
  await s.focus();
  await inc.click();
  await expect(s).toHaveValue('2');
  await expect(s).toBeFocused();
  await expect(dec).toBeEnabled();
});

test('typed values are clamped and unreadable text goes back to the last value', async ({ page }) => {
  const s = page.getByRole('spinbutton', { name: 'Quantity' });
  await s.fill('42');
  await s.press('Enter');
  await expect(s).toHaveValue('10');
  await s.fill('abc');
  await s.press('Tab');
  await expect(s).toHaveValue('10');
  await s.fill('');
  await s.press('Tab');
  await expect(s).toHaveValue('');
  await expect(s).not.toHaveAttribute('aria-valuenow');
});

test('decimal steps avoid float noise and empty fields start from min', async ({ page }) => {
  const s = page.getByRole('spinbutton', { name: 'Weight (kg)' });
  await s.focus();
  await page.keyboard.press('ArrowUp');
  await expect(s).toHaveValue('0');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
  await expect(s).toHaveValue('1.5');
  await s.fill('0.1');
  await s.press('Enter');
  await page.keyboard.press('ArrowUp');
  await expect(s).toHaveValue('0.6');
});

test('reads and formats numbers in the page language', async ({ page }) => {
  const s = page.getByRole('spinbutton', { name: 'Altura (m)' });
  await expect(s).toHaveValue('1,75');
  await s.fill('1,8');
  await s.press('Enter');
  expect(await host(page, 'ptbr').evaluate((el) => el.value)).toBe(1.8);
  const price = page.getByRole('spinbutton', { name: 'Preço' });
  await expect(price).toHaveValue(/19,90/);
  await expect(price).toHaveAttribute('aria-valuetext', /19,90/);
  await expect(host(page, 'price').getByRole('button', { name: 'Aumentar' })).toBeVisible();
  await price.fill('R$ 25,5');
  await price.press('Enter');
  expect(await host(page, 'price').evaluate((el) => el.value)).toBe(25.5);
});

test('disabled and read only fields do not step', async ({ page }) => {
  await expect(page.getByRole('spinbutton', { name: 'Disabled' })).toBeDisabled();
  const ro = page.getByRole('spinbutton', { name: 'Read only' });
  await ro.focus();
  await page.keyboard.press('ArrowUp');
  await expect(ro).toHaveValue('3');
  await expect(host(page, 'readonly').getByRole('button', { name: 'Increase' })).toBeDisabled();
});

test('error text marks the field invalid and describes it', async ({ page }) => {
  const s = page.getByRole('spinbutton', { name: 'Seats' });
  await expect(s).toHaveAttribute('aria-invalid', 'true');
  await expect(s).toHaveAccessibleDescription('Only 10 seats left.');
});

test('in a form: submits the plain number, required when empty, reset restores it', async ({ page }) => {
  const form = page.locator('form[data-form]');
  const s = form.getByRole('spinbutton', { name: /Tickets/ });
  await s.focus();
  await page.keyboard.press('ArrowUp');
  expect(await form.evaluate((f) => new FormData(f).get('tickets'))).toBe('3');
  await s.fill('');
  await s.press('Tab');
  expect(await form.locator('baroni-number-field').evaluate((el) => el.validity.valueMissing)).toBe(true);
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(s).toHaveValue('2');
  expect(await form.evaluate((f) => new FormData(f).get('tickets'))).toBe('2');
});

test('the decrease and increase buttons mirror their start and end positions in RTL', async ({ page }) => {
  const h = host(page, 'qty');
  await h.evaluate((el) => (el.dir = 'rtl'));
  const decrease = await h.locator('[part="decrease"]').boundingBox();
  const control = await h.locator('[part="control"]').boundingBox();
  const increase = await h.locator('[part="increase"]').boundingBox();
  expect(decrease.x).toBeGreaterThanOrEqual(control.x + control.width);
  expect(increase.x + increase.width).toBeLessThanOrEqual(control.x);
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = host(page, 'qty').locator('[part="field"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
