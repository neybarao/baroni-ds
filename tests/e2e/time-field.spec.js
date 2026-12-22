// <baroni-time-field> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-time-field--overview&viewMode=story&globals=theme:light';
const field = (page, t) => page.locator(`baroni-time-field[data-t="${t}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await field(page, 'default').waitFor();
});

test('is a time input named by its label and described by its help text', async ({ page }) => {
  const input = field(page, 'default').getByLabel('Start time');
  await expect(input).toHaveAttribute('type', 'time');
  await expect(input).toHaveAccessibleDescription('Your local time');
});

test('filling sets the 24-hour value, fires change and minutes are exposed', async ({ page }) => {
  const f = field(page, 'default');
  await f.evaluate((el) => el.addEventListener('change', () => (el.dataset.changed = 'yes')));
  await f.getByLabel('Start time').fill('13:45');
  await expect.poll(() => f.evaluate((el) => el.value)).toBe('13:45');
  await expect(f).toHaveAttribute('data-changed', 'yes');
  expect(await f.evaluate((el) => el.valueAsMinutes)).toBe(13 * 60 + 45);
});

test('arrow keys change the focused part of the time', async ({ page }) => {
  const f = field(page, 'range');
  const input = f.getByLabel('Appointment');
  await input.focus();
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => f.evaluate((el) => el.value)).not.toBe('09:15');
});

test('min, max and step make values outside invalid', async ({ page }) => {
  const f = field(page, 'range');
  await f.getByLabel('Appointment').fill('07:00');
  await expect.poll(() => f.evaluate((el) => el.validity.rangeUnderflow)).toBe(true);
  await f.getByLabel('Appointment').fill('19:00');
  await expect.poll(() => f.evaluate((el) => el.validity.rangeOverflow)).toBe(true);
  await f.getByLabel('Appointment').fill('09:10');
  await expect.poll(() => f.evaluate((el) => el.validity.stepMismatch)).toBe(true);
  await f.getByLabel('Appointment').fill('10:30');
  await expect.poll(() => f.evaluate((el) => el.checkValidity())).toBe(true);
});

test('required, error, read-only and disabled states', async ({ page }) => {
  expect(await field(page, 'required').evaluate((el) => el.validity.valueMissing)).toBe(true);
  const err = field(page, 'error');
  await expect(err.getByLabel('Delivery')).toHaveAttribute('aria-invalid', 'true');
  await expect(err.getByLabel('Delivery')).toHaveAccessibleDescription('We deliver until 20:00.');
  await expect(field(page, 'readonly').getByLabel('Opens at')).toHaveAttribute('readonly', '');
  await expect(field(page, 'disabled').getByLabel('Closes at')).toBeDisabled();
});

test('step="1" keeps seconds in the value', async ({ page }) => {
  expect(await field(page, 'seconds').evaluate((el) => el.valueAsMinutes)).toBe(1.5);
  await expect(field(page, 'seconds').getByLabel('Lap time')).toHaveValue('00:01:30');
});

test('the time is submitted with the form under its name', async ({ page }) => {
  const data = await page.locator('form[data-t="form"]').evaluate((f) => Object.fromEntries(new FormData(f)));
  expect(data).toEqual({ meeting: '14:00' });
});

test('label, help and error text start at the right edge in RTL', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const aligned = await field(page, 'default').evaluate((el) => {
    const root = el.shadowRoot;
    const right = root.querySelector('[part="field"]').getBoundingClientRect().right;
    return ['label', 'help'].map((part) => {
      const range = document.createRange();
      range.selectNodeContents(root.querySelector(`[part="${part}"]`));
      return Math.abs(range.getBoundingClientRect().right - right);
    });
  });
  for (const distance of aligned) expect(distance).toBeLessThan(2);
  const error = await field(page, 'error').evaluate((el) => {
    const root = el.shadowRoot;
    const icon = root.querySelector('[part="error"] baroni-icon').getBoundingClientRect();
    const span = root.querySelector('[part="error"] span');
    const range = document.createRange();
    range.selectNodeContents(span);
    return {
      iconFromRight: Math.abs(icon.right - root.querySelector('[part="field"]').getBoundingClientRect().right),
      textRight: range.getBoundingClientRect().right,
      spanRight: span.getBoundingClientRect().right,
      iconLeft: icon.left,
    };
  });
  expect(error.iconFromRight).toBeLessThan(2);
  expect(Math.abs(error.textRight - error.spanRight)).toBeLessThan(2);
  expect(error.textRight).toBeLessThanOrEqual(error.iconLeft);
});
