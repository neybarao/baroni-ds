// <baroni-checkbox> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-checkbox--overview&viewMode=story&globals=theme:light';
const box = (page, state) => page.locator(`baroni-checkbox[data-state="${state}"]`);
const controlStyle = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el.shadowRoot.querySelector('[part="control"]'))[p], prop);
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
  await page.locator('baroni-checkbox').first().waitFor();
});

test('the label names the checkbox and states are announced', async ({ page }) => {
  await expect(page.getByRole('checkbox', { name: 'Unchecked' })).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Unchecked' })).toHaveAccessibleDescription('Help text');
  await expect(page.getByRole('checkbox', { name: 'Checked', exact: true })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Indeterminate' })).toBeChecked({ checked: false });
  expect(await page.getByRole('checkbox', { name: 'Indeterminate' }).evaluate((n) => n.indeterminate)).toBe(true);
});

test('clicking the label toggles it and fires change', async ({ page }) => {
  const el = box(page, 'unchecked');
  await el.evaluate((n) => {
    window.events = 0;
    n.addEventListener('change', () => window.events++);
  });
  await el.locator('label').click();
  expect(await el.evaluate((n) => n.checked)).toBe(true);
  expect(await page.evaluate(() => window.events)).toBe(1);
  await page.keyboard.press('Space');
  expect(await el.evaluate((n) => n.checked)).toBe(false);
});

test('checked uses the brand fill with a 3:1 edge, focus shows the ring', async ({ page }) => {
  const el = box(page, 'checked');
  expect(await controlStyle(el, 'backgroundColor')).toBe(await cssVar(page, '--baroni-choice-color-background-checked'));
  expect(await controlStyle(el, 'borderTopColor')).toBe(await cssVar(page, '--baroni-choice-color-border-checked'));
  await page.getByRole('checkbox', { name: 'Checked', exact: true }).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(await controlStyle(el, 'outlineStyle')).toBe('solid');
});

test('error text marks it invalid, with words and an icon', async ({ page }) => {
  const input = page.getByRole('checkbox', { name: 'I accept the terms' }).first();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription('Accept the terms to continue.');
  expect(await controlStyle(box(page, 'error'), 'borderTopColor')).toBe(await cssVar(page, '--baroni-choice-color-border-invalid'));
});

test('disabled cannot be toggled', async ({ page }) => {
  await expect(page.getByRole('checkbox', { name: 'Disabled', exact: true })).toBeDisabled();
  await box(page, 'disabled').locator('label').click({ force: true });
  expect(await box(page, 'disabled').evaluate((n) => n.checked)).toBe(false);
});

test('rows are at least 24px high and boxes follow the size tokens', async ({ page }) => {
  const sizes = await page.$$eval('baroni-checkbox[data-size]', (els) =>
    els.map((el) => [el.shadowRoot.querySelector('[part="control"]').getBoundingClientRect().height, el.shadowRoot.querySelector('.row').getBoundingClientRect().height]),
  );
  expect(sizes.map(([b]) => b)).toEqual([16, 20, 24]);
  for (const [, row] of sizes) expect(row).toBeGreaterThanOrEqual(24);
});

test('select all becomes indeterminate when some items are checked', async ({ page }) => {
  const all = page.locator('baroni-checkbox[data-all]');
  await all.locator('label').click();
  expect(await page.$$eval('baroni-checkbox[data-item]', (els) => els.every((e) => e.checked))).toBe(true);
  await page.locator('baroni-checkbox[data-item]').nth(1).locator('label').click();
  expect(await all.evaluate((n) => [n.checked, n.indeterminate])).toEqual([false, true]);
});

test('works in a form: required, submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('');
  await form.locator('baroni-checkbox[name="terms"] label').click();
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"terms":"yes","newsletter":"on"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await form.locator('baroni-checkbox[name="terms"]').evaluate((n) => n.checked)).toBe(false);
});

test('the checkbox sits at the inline start of the label, on the right in RTL', async ({ page }) => {
  const h = box(page, 'unchecked');
  await h.evaluate((el) => (el.dir = 'rtl'));
  const control = await h.locator('[part="control"]').boundingBox();
  const label = await h.locator('[part="label"]').boundingBox();
  expect(control.x).toBeGreaterThanOrEqual(label.x + label.width);
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = box(page, 'unchecked').locator('[part="control"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
