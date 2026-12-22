// <baroni-radio-group> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-radio-group--overview&viewMode=story&globals=theme:light';
const group = (page, state) => page.locator(`baroni-radio-group[data-state="${state}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-radio').first().waitFor();
});

test('the group is named by its label and options are announced', async ({ page }) => {
  await expect(page.getByRole('radiogroup', { name: 'Shipping' }).first()).toHaveAccessibleDescription('Help text');
  const g = group(page, 'default');
  await expect(g.getByRole('radio', { name: 'Standard' })).toBeChecked();
  await expect(g.getByRole('radio', { name: 'Express' })).not.toBeChecked();
  await expect(g.getByRole('radio', { name: 'Express' })).toHaveAttribute('aria-posinset', '2');
  await expect(g.getByRole('radio', { name: 'Express' })).toHaveAttribute('aria-setsize', '3');
});

test('clicking an option selects it and fires change once', async ({ page }) => {
  const g = group(page, 'default');
  await g.evaluate((n) => {
    window.events = 0;
    n.addEventListener('change', () => window.events++);
  });
  await g.locator('baroni-radio[value="express"] label').click();
  expect(await g.evaluate((n) => n.value)).toBe('express');
  await expect(g.getByRole('radio', { name: 'Standard' })).not.toBeChecked();
  expect(await page.evaluate(() => window.events)).toBe(1);
});

test('one tab stop; arrow keys move the selection, skip disabled options and wrap', async ({ page }) => {
  const g = group(page, 'option-disabled');
  await g.getByRole('radio', { name: 'Free' }).focus();
  expect(await g.evaluate((n) => [...n.querySelectorAll('baroni-radio')].map((r) => r.shadowRoot.querySelector('input').tabIndex))).toEqual([0, -1, -1]);
  await page.keyboard.press('ArrowDown');
  expect(await g.evaluate((n) => n.value)).toBe('pro');
  await expect(g.getByRole('radio', { name: 'Pro' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  expect(await g.evaluate((n) => n.value)).toBe('free');
  await page.keyboard.press('ArrowUp');
  expect(await g.evaluate((n) => n.value)).toBe('pro');
});

test('error text marks the group invalid; a disabled group cannot change', async ({ page }) => {
  const g = page.getByRole('radiogroup', { name: 'Size (required)' });
  await expect(g).toHaveAttribute('aria-invalid', 'true');
  await expect(g).toHaveAccessibleDescription('Choose a size.');
  const d = group(page, 'disabled');
  await expect(d.getByRole('radio', { name: 'Standard' })).toBeDisabled();
  await d.locator('baroni-radio[value="standard"] label').click({ force: true });
  expect(await d.evaluate((n) => n.value)).toBe('express');
});

test('sizes apply to every option and rows are at least 24px high', async ({ page }) => {
  const boxes = await page.$$eval('baroni-radio-group[data-size] baroni-radio:first-child', (els) =>
    els.map((el) => [el.shadowRoot.querySelector('input').getBoundingClientRect().height, el.shadowRoot.querySelector('.row').getBoundingClientRect().height]),
  );
  expect(boxes.map(([b]) => b)).toEqual([16, 20, 24]);
  for (const [, row] of boxes) expect(row).toBeGreaterThanOrEqual(24);
});

test('works in a form: required, submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('');
  await form.locator('baroni-radio[value="pickup"] label').click();
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"shipping":"pickup"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await form.locator('baroni-radio-group').evaluate((n) => n.value)).toBe('');
});

test('horizontal arrow keys move selection and focus in the mirrored direction in RTL', async ({ page }) => {
  const g = group(page, 'default');
  await g.evaluate(async (el) => {
    el.dir = 'rtl';
    el.orientation = 'horizontal';
    await el.updateComplete;
  });
  const standard = g.getByRole('radio', { name: 'Standard' });
  const express = g.getByRole('radio', { name: 'Express' });
  await standard.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(express).toBeChecked();
  await expect(express).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(standard).toBeChecked();
  await expect(standard).toBeFocused();
});
