// <baroni-divider> rendering and semantics in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-divider--overview&viewMode=story&globals=theme:light';
const dv = (page, c) => page.locator(`baroni-divider[data-case="${c}"]`);
const lines = (loc) =>
  loc.evaluate((el) =>
    [...el.shadowRoot.querySelectorAll('[part="line"]')]
      .filter((l) => getComputedStyle(l).display !== 'none')
      .map((l) => {
        const r = l.getBoundingClientRect();
        const cs = getComputedStyle(l);
        return { w: r.width, h: r.height, top: cs.borderTopWidth, start: cs.borderLeftWidth, color: cs.borderTopColor };
      }),
  );

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await dv(page, 'default').waitFor();
});

test('is a separator, vertical ones say so', async ({ page }) => {
  await expect(dv(page, 'default')).toHaveAttribute('role', 'separator');
  await expect(dv(page, 'default')).not.toHaveAttribute('aria-orientation');
  await expect(dv(page, 'vertical')).toHaveAttribute('role', 'separator');
  await expect(dv(page, 'vertical')).toHaveAttribute('aria-orientation', 'vertical');
  await expect(page.getByRole('separator')).toHaveCount(4);
});

test('horizontal draws one full-width 1px rule', async ({ page }) => {
  const l = await lines(dv(page, 'default'));
  expect(l).toHaveLength(1);
  expect(l[0].top).toBe('1px');
  const host = await dv(page, 'default').boundingBox();
  expect(Math.round(l[0].w)).toBe(Math.round(host.width));
});

test('strong uses a different color', async ({ page }) => {
  const a = (await lines(dv(page, 'default')))[0].color;
  const b = (await lines(dv(page, 'strong')))[0].color;
  expect(a).not.toBe(b);
});

test('a label is read as text between two hidden lines', async ({ page }) => {
  const d = dv(page, 'label');
  await expect(d).not.toHaveAttribute('role');
  const l = await lines(d);
  expect(l).toHaveLength(2);
  const label = await d.evaluate((el) => el.shadowRoot.querySelector('[part="label"]').getBoundingClientRect());
  expect(label.width).toBeGreaterThan(0);
  expect(Math.abs(l[0].w - l[1].w)).toBeLessThan(2);
  await expect(d).toHaveText('or');
});

test('vertical takes the row height and draws on the inline start', async ({ page }) => {
  const l = (await lines(dv(page, 'vertical')))[0];
  expect(l.start).toBe('1px');
  expect(l.top).toBe('0px');
  const row = await page.locator('[data-row] span').first().boundingBox();
  expect(l.h).toBeGreaterThanOrEqual(row.height - 1);
});

test('decorative is hidden from assistive technology', async ({ page }) => {
  await expect(dv(page, 'decorative')).toHaveAttribute('aria-hidden', 'true');
  await expect(dv(page, 'decorative')).not.toHaveAttribute('role');
});
