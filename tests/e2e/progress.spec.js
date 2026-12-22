// <baroni-progress> semantics and rendering in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-progress--overview&viewMode=story&globals=theme:light';
const bar = (page, sel) => page.locator(`baroni-progress${sel}`);
const geo = (loc) =>
  loc.evaluate((el) => {
    const t = el.shadowRoot.querySelector('[part="track"]').getBoundingClientRect();
    const f = el.shadowRoot.querySelector('[part="fill"]').getBoundingClientRect();
    return { track: t, fill: f };
  });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-progress').first().waitFor();
});

test('is a progressbar named by its label with values', async ({ page }) => {
  const pb = bar(page, '[data-p="value"]').getByRole('progressbar', { name: 'Uploading report.pdf' });
  await expect(pb).toHaveAttribute('aria-valuenow', '40');
  await expect(pb).toHaveAttribute('aria-valuemax', '100');
  await expect(pb).toHaveAttribute('aria-valuetext', '40%');
  const m = bar(page, '[data-p="max"]').getByRole('progressbar', { name: 'Storage used' });
  await expect(m).toHaveAttribute('aria-valuetext', '75%');
});

test('the fill width follows the value', async ({ page }) => {
  await page.waitForTimeout(400);
  const g = await geo(bar(page, '[data-p="value"]'));
  expect(Math.abs(g.fill.width / g.track.width - 0.4)).toBeLessThan(0.02);
  await expect(bar(page, '[data-p="value"]').locator('[part="value"]')).toHaveText('40%');
});

test('without value it is indeterminate and animated', async ({ page }) => {
  const el = bar(page, '[data-p="indeterminate"]');
  const pb = el.getByRole('progressbar', { name: 'Preparing export' });
  await expect(pb).not.toHaveAttribute('aria-valuenow', /.*/);
  const anim = await el.evaluate((e) => getComputedStyle(e.shadowRoot.querySelector('[part="fill"]')).animationName);
  expect(anim).toBe('slide');
});

test('hide-label keeps the name but hides the text', async ({ page }) => {
  const el = bar(page, '[data-p="hidden"]');
  await expect(el.getByRole('progressbar', { name: 'Step 2 of 4' })).toBeAttached();
  const h = await el.evaluate((e) => e.shadowRoot.querySelector('.header').getBoundingClientRect().height);
  expect(h).toBeLessThanOrEqual(1);
});

test('variants use their fill token and sizes are 4 and 8px', async ({ page }) => {
  for (const v of ['brand', 'success', 'warning', 'danger']) {
    const s = await bar(page, `[data-variant="${v}"]`).evaluate((e, v) => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = `var(--baroni-progress-color-${v})`;
      document.body.append(probe);
      const want = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { got: getComputedStyle(e.shadowRoot.querySelector('[part="fill"]')).backgroundColor, want };
    }, v);
    expect(s.got, v).toBe(s.want);
  }
  expect(Math.round((await geo(bar(page, '[data-size="sm"]'))).track.height)).toBe(4);
  expect(Math.round((await geo(bar(page, '[data-size="md"]'))).track.height)).toBe(8);
});

test('fills from the start edge in RTL', async ({ page }) => {
  await page.waitForTimeout(400);
  const g = await geo(bar(page, '[data-p="rtl"]'));
  expect(Math.abs(g.fill.right - g.track.right)).toBeLessThanOrEqual(1);
});
