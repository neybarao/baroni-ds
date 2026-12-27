// <baroni-stepper> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-stepper--overview&viewMode=story&globals=theme:light';
const stepper = (page, s) => page.locator(`baroni-stepper[data-s="${s}"]`);
const steps = (page, s) => stepper(page, s).locator('baroni-step');

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await stepper(page, 'default').waitFor();
});

test('is a named list of steps; states follow current', async ({ page }) => {
  const list = stepper(page, 'default').getByRole('list', { name: 'Checkout progress' });
  await expect(list).toBeVisible();
  await expect(stepper(page, 'default').getByRole('listitem')).toHaveCount(4);
  const states = await steps(page, 'default').evaluateAll((els) => els.map((e) => e.state));
  expect(states).toEqual(['complete', 'current', 'upcoming', 'upcoming']);
});

test('labels announce position and completion; the current step has aria-current=step', async ({ page }) => {
  const items = stepper(page, 'default').getByRole('listitem');
  await expect(items.nth(0).getByRole('link')).toHaveAccessibleName(/Step 1 of 4: Cart\s*, Completed/);
  expect(await items.nth(1).ariaSnapshot()).toContain('Step 2 of 4: Shipping');
  await expect(stepper(page, 'default').locator('baroni-step').nth(1).locator('[aria-current="step"]')).toHaveCount(1);
  // The indicator is decorative.
  await expect(items.nth(0).locator('[part="indicator"]')).toHaveAttribute('aria-hidden', 'true');
  // A step with href is a link.
  await expect(items.nth(0).getByRole('link', { name: /Cart/ })).toHaveAttribute('href', '#cart');
});

test('changing current updates the steps; past the last step all are complete', async ({ page }) => {
  const s = stepper(page, 'default');
  await s.evaluate((el) => (el.current = 4));
  await expect.poll(() => steps(page, 'default').evaluateAll((els) => els.map((e) => e.state))).toEqual(['complete', 'complete', 'complete', 'current']);
  const done = await steps(page, 'done').evaluateAll((els) => els.map((e) => e.state));
  expect(done).toEqual(['complete', 'complete', 'complete', 'complete']);
});

test('error marks a step and is announced; adding error later updates it', async ({ page }) => {
  await expect(steps(page, 'error').nth(1)).toHaveAttribute('state', 'error');
  expect(await stepper(page, 'error').getByRole('listitem').nth(1).ariaSnapshot()).toMatch(/Step 2 of 4: Shipping\s*, Error/);
  const third = steps(page, 'default').nth(2);
  await third.evaluate((el) => (el.error = true));
  await expect(third).toHaveAttribute('state', 'error');
});

test('vertical: steps stack and the connector runs down beside the text', async ({ page }) => {
  const s = steps(page, 'vertical');
  const a = await s.nth(0).boundingBox();
  const b = await s.nth(1).boundingBox();
  expect(b.y).toBeGreaterThan(a.y + a.height - 1);
  expect(Math.abs(a.x - b.x)).toBeLessThan(1);
  const line = await s.nth(0).evaluate((el) => {
    const r = el.shadowRoot.querySelector('[part="connector"]').getBoundingClientRect();
    return { w: r.width, h: r.height };
  });
  expect(line.h).toBeGreaterThan(line.w);
});

test('horizontal: steps sit in one row and the last step has no connector', async ({ page }) => {
  const s = steps(page, 'default');
  const ys = await s.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().y)));
  expect(new Set(ys).size).toBe(1);
  const lastLine = await s.nth(3).evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="connector"]')).display);
  expect(lastLine).toBe('none');
});

test('horizontal steps run from right to left in RTL', async ({ page }) => {
  await stepper(page, 'default').evaluate((el) => (el.dir = 'rtl'));
  const boxes = await steps(page, 'default').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(4);
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].x).toBeLessThan(boxes[i - 1].x);
    expect(Math.round(boxes[i].y)).toBe(Math.round(boxes[i - 1].y));
  }
});

test('a horizontal stepper that does not fit stacks, and goes back to one row when there is room', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const rows = () => steps(page, 'narrow').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().y))).size);
  const box = stepper(page, 'narrow').locator('..');
  await expect.poll(rows).toBe(4);
  await box.evaluate((el) => (el.style.maxInlineSize = '48rem'));
  await expect.poll(rows).toBe(1);
  await box.evaluate((el) => (el.style.maxInlineSize = '18rem'));
  await expect.poll(rows).toBe(4);
  // Nothing sticks out of the container.
  expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  // The same inside a flex row, where items are as wide as their content.
  await box.evaluate((el) => (el.style.display = 'flex'));
  await expect.poll(rows).toBe(4);
  await box.evaluate((el) => (el.style.maxInlineSize = '48rem'));
  await expect.poll(rows).toBe(1);
  // A longer label that no longer fits.
  await steps(page, 'narrow').nth(0).evaluate((el) => (el.textContent = 'Donaudampfschifffahrtsgesellschaft'.repeat(3)));
  await expect.poll(rows).toBe(4);
  expect(errors).toEqual([]);
});
