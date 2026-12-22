// <baroni-slider> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-slider--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-slider[data-case="${c}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await host(page, 'volume').waitFor();
});

test('is a labelled slider with its range', async ({ page }) => {
  const s = page.getByRole('slider', { name: 'Maximum price' });
  await expect(s).toHaveAttribute('min', '0');
  await expect(s).toHaveAttribute('max', '500');
  await expect(s).toHaveValue('200');
  await expect(s).toHaveAccessibleDescription('Steps of 50.');
});

test('defaults to the middle of the range', async ({ page }) => {
  await expect(page.getByRole('slider', { name: 'No value set' })).toHaveValue('50');
});

test('valueFormatter drives the display and aria-valuetext', async ({ page }) => {
  const s = page.getByRole('slider', { name: 'Volume' }).first();
  await expect(s).toHaveAttribute('aria-valuetext', '40%');
  await expect(host(page, 'volume').locator('output')).toHaveText('40%');
  await expect(page.getByRole('slider', { name: 'Maximum price' })).not.toHaveAttribute('aria-valuetext');
});

test('arrow keys step the value, update the display and fire input then change', async ({ page }) => {
  const h = host(page, 'price');
  await h.evaluate((el) => {
    el.dataset.events = '';
    for (const t of ['input', 'change']) el.addEventListener(t, () => (el.dataset.events += t[0]));
  });
  const s = page.getByRole('slider', { name: 'Maximum price' });
  await s.focus();
  await page.keyboard.press('ArrowRight');
  await expect(s).toHaveValue('250');
  await expect(h.locator('output')).toHaveText('250');
  expect(await h.evaluate((el) => el.value)).toBe(250);
  await expect(h).toHaveAttribute('data-events', 'ic');
  await page.keyboard.press('End');
  await expect(s).toHaveValue('500');
});

test('the filled track follows the value', async ({ page }) => {
  const pct = () => host(page, 'price').evaluate((el) => el.shadowRoot.querySelector('input').style.getPropertyValue('--_pct'));
  expect(await pct()).toBe('40%');
  await host(page, 'price').evaluate((el) => (el.value = 500));
  await expect.poll(pct).toBe('100%');
});

test('clamps and snaps values set from code', async ({ page }) => {
  const h = host(page, 'price');
  await h.evaluate((el) => (el.value = 9999));
  await expect(page.getByRole('slider', { name: 'Maximum price' })).toHaveValue('500');
  await h.evaluate((el) => (el.value = 123));
  await expect(page.getByRole('slider', { name: 'Maximum price' })).toHaveValue('100');
});

test('disabled and error states', async ({ page }) => {
  await expect(page.getByRole('slider', { name: 'Disabled' })).toBeDisabled();
  const err = page.getByRole('slider', { name: 'Budget' });
  await expect(err).toHaveAttribute('aria-invalid', 'true');
  await expect(err).toHaveAccessibleDescription('Above your monthly limit.');
});

test('submits with the form and resets', async ({ page }) => {
  const form = page.locator('[data-form]');
  const value = () => form.evaluate((f) => new FormData(f).get('brightness'));
  expect(await value()).toBe('70');
  const s = page.getByRole('slider', { name: 'Brightness' });
  await s.focus();
  await page.keyboard.press('ArrowLeft');
  expect(await value()).toBe('69');
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await value()).toBe('70');
  await expect(s).toHaveValue('70');
});

test('the fill starts on the right in RTL', async ({ page }) => {
  const dir = await host(page, 'rtl').evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('input')).getPropertyValue('--_dir').trim());
  expect(dir).toBe('to left');
});

test('tick-step draws decorative marks that line up with the thumb at each value', async ({ page }) => {
  const ticks = host(page, 'ticks').locator('[part="ticks"]');
  await expect(ticks).toHaveAttribute('aria-hidden', 'true');
  await expect(ticks.locator('.tick')).toHaveCount(11);
  await expect(host(page, 'ticks').locator('[part="ticks"] .tick').first()).toHaveText('');
  const labelled = host(page, 'tick-labels').locator('[part="ticks"] .tick');
  await expect(labelled).toHaveText(['0%', '25%', '50%', '75%', '100%']);
  // The middle mark sits under the thumb centre when the value is in the middle.
  const s = page.getByRole('slider', { name: 'Opacity' });
  const box = await s.boundingBox();
  const mid = await labelled.nth(2).boundingBox();
  expect(Math.abs(mid.x + mid.width / 2 - (box.x + box.width / 2))).toBeLessThan(1.5);
  // Ticks sit just under the track, not under the whole input box.
  expect(mid.y - (box.y + box.height / 2)).toBeLessThan(box.height / 2);
});

test('tick marks run from the right in RTL', async ({ page }) => {
  const t = host(page, 'rtl').locator('[part="ticks"] .tick');
  const first = await t.first().boundingBox();
  const last = await t.last().boundingBox();
  expect(first.x).toBeGreaterThan(last.x);
});
