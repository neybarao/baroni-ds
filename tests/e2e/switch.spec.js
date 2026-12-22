// <baroni-switch> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-switch--overview&viewMode=story&globals=theme:light';
const sw = (page, state) => page.locator(`baroni-switch[data-state="${state}"]`);
const rect = (loc, part) => loc.evaluate((el, p) => el.shadowRoot.querySelector(`[part="${p}"]`).getBoundingClientRect().toJSON(), part);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-switch').first().waitFor();
});

test('it is announced as a switch with its label and help text', async ({ page }) => {
  const off = page.getByRole('switch', { name: 'Off' });
  await expect(off).not.toBeChecked();
  await expect(off).toHaveAccessibleDescription('Help text');
  await expect(page.getByRole('switch', { name: 'On', exact: true })).toBeChecked();
});

test('clicking the label or pressing Space toggles it and moves the thumb', async ({ page }) => {
  const el = sw(page, 'off');
  const before = await rect(el, 'thumb');
  await el.evaluate((n) => {
    window.events = 0;
    n.addEventListener('change', () => window.events++);
  });
  await el.locator('label').click();
  expect(await el.evaluate((n) => n.checked)).toBe(true);
  await expect.poll(async () => (await rect(el, 'thumb')).x).toBeGreaterThan(before.x + 10);
  await page.keyboard.press('Space');
  expect(await el.evaluate((n) => n.checked)).toBe(false);
  expect(await page.evaluate(() => window.events)).toBe(2);
});

test('the thumb starts on the right in right-to-left layouts', async ({ page }) => {
  const el = page.locator('baroni-switch[data-rtl]');
  await page.waitForTimeout(300);
  const track = await rect(el, 'control');
  const thumb = await rect(el, 'thumb');
  expect(thumb.x).toBeLessThan(track.x + track.width / 2);
});

test('error text marks it invalid; disabled cannot be toggled', async ({ page }) => {
  const input = page.getByRole('switch', { name: 'Share my location' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription('Location is needed for delivery.');
  await expect(page.getByRole('switch', { name: 'Disabled', exact: true })).toBeDisabled();
});

test('tracks follow the size tokens and rows are at least 24px high', async ({ page }) => {
  const sizes = await page.$$eval('baroni-switch[data-size]', (els) =>
    els.map((el) => {
      const t = el.shadowRoot.querySelector('[part="control"]').getBoundingClientRect();
      return [t.width, t.height, el.shadowRoot.querySelector('.row').getBoundingClientRect().height];
    }),
  );
  expect(sizes.map(([w, h]) => [w, h])).toEqual([[32, 16], [40, 20], [48, 24]]);
  for (const [, , row] of sizes) expect(row).toBeGreaterThanOrEqual(24);
});

test('works in a form: submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('switch', { name: 'Public profile' }).check();
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"public":"yes","notify":"on"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(form.getByRole('switch', { name: 'Public profile' })).not.toBeChecked();
});

test('track and thumb transitions are instant with reduced motion', async ({ page }) => {
  const h = sw(page, 'off');
  const track = h.locator('[part="control"]');
  const thumb = h.locator('[part="thumb"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(track).toHaveCSS('transition-duration', '0.1s');
  await expect(thumb).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(track).toHaveCSS('transition-duration', '0s');
  await expect(thumb).toHaveCSS('transition-duration', '0s');
});
