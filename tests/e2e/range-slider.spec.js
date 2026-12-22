// <baroni-range-slider> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-range-slider--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-range-slider[data-case="${c}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await host(page, 'price').waitFor();
});

test('is a group named by the label with two named sliders', async ({ page }) => {
  const g = host(page, 'price').getByRole('group', { name: 'Price' });
  await expect(g.getByRole('slider')).toHaveCount(2);
  const lo = g.getByRole('slider', { name: 'Minimum' });
  const hi = g.getByRole('slider', { name: 'Maximum' });
  await expect(lo).toHaveValue('100');
  await expect(hi).toHaveValue('300');
  await expect(lo).toHaveAttribute('aria-valuetext', '$100');
  await expect(host(page, 'price').locator('[part="value"]')).toHaveText('$100 – $300');
});

test('the keyboard moves each thumb and a thumb stops at the other', async ({ page }) => {
  const h = host(page, 'price');
  const lo = h.getByRole('slider', { name: 'Minimum' });
  await lo.focus();
  await page.keyboard.press('ArrowRight');
  expect(await h.evaluate((el) => el.valueStart)).toBe(110);
  await page.keyboard.press('End');
  await expect(lo).toHaveValue('300');
  expect(await h.evaluate((el) => [el.valueStart, el.valueEnd])).toEqual([300, 300]);
  const hi = h.getByRole('slider', { name: 'Maximum' });
  await hi.focus();
  await page.keyboard.press('Home');
  await expect(hi).toHaveValue('300');
  await page.keyboard.press('End');
  await expect(hi).toHaveValue('500');
});

test('dragging a thumb moves it and fires change', async ({ page }) => {
  const h = host(page, 'price');
  await h.evaluate((el) => {
    el.dataset.changes = '0';
    el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes) + 1)));
  });
  const track = h.locator('[part="track"]');
  const box = await track.boundingBox();
  // End thumb sits at 60% of the track; drag it to about 80%.
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const end = await h.evaluate((el) => el.valueEnd);
  expect(end).toBeGreaterThan(350);
  expect(end).toBeLessThan(450);
  await expect(h).toHaveAttribute('data-changes', '1');
});

test('defaults to the full range; when both thumbs meet at the end the start stays reachable', async ({ page }) => {
  const d = host(page, 'default');
  await expect(d.getByRole('slider', { name: 'Minimum' })).toHaveValue('0');
  await expect(d.getByRole('slider', { name: 'Maximum' })).toHaveValue('100');
  await d.evaluate((el) => {
    el.valueStart = 100;
  });
  await expect(d.getByRole('slider', { name: 'Minimum' })).toHaveClass(/top/);
});

test('disabled and error states', async ({ page }) => {
  await expect(host(page, 'disabled').getByRole('slider').first()).toBeDisabled();
  const e = host(page, 'error').getByRole('slider', { name: 'Minimum' });
  await expect(e).toHaveAttribute('aria-invalid', 'true');
  await expect(e).toHaveAccessibleDescription('Narrow the range to search.');
});

test('in a form: submits two entries and reset restores them', async ({ page }) => {
  const form = page.locator('form[data-form]');
  expect(await form.evaluate((f) => new FormData(f).getAll('nights'))).toEqual(['3', '7']);
  const s = form.locator('baroni-range-slider');
  await s.getByRole('slider', { name: 'Maximum' }).focus();
  await page.keyboard.press('ArrowRight');
  expect(await form.evaluate((f) => new FormData(f).getAll('nights'))).toEqual(['3', '8']);
  await form.getByRole('button', { name: 'Reset' }).click();
  expect(await form.evaluate((f) => new FormData(f).getAll('nights'))).toEqual(['3', '7']);
});

test('fills from the right in right-to-left pages', async ({ page }) => {
  const dir = await host(page, 'rtl').evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="track"]')).getPropertyValue('--_dir').trim());
  expect(dir).toBe('to left');
});

test('tick-step draws a decorative mark for each value', async ({ page }) => {
  const ticks = host(page, 'nights').locator('[part="ticks"]');
  await expect(ticks).toHaveAttribute('aria-hidden', 'true');
  await expect(ticks.locator('.tick')).toHaveCount(14);
  await expect(host(page, 'rtl').locator('[part="ticks"] .tick')).toHaveText(['0', '25', '50', '75', '100']);
});
