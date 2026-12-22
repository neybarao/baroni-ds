// <baroni-segment> states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-segment--overview&viewMode=story&globals=theme:light';
const seg = (page, s) => page.locator(`baroni-segment[data-state="${s}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await seg(page, 'default').waitFor();
});

test('sets role, aria-checked and aria-disabled', async ({ page }) => {
  await expect(page.getByRole('radio', { name: 'Checked' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: 'Default' })).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('radio', { name: 'Disabled' })).toHaveAttribute('aria-disabled', 'true');
});

test('icon-only segment is named by label and shows it as a tooltip', async ({ page }) => {
  const s = page.getByRole('radio', { name: 'Grid' });
  await expect(s).toBeVisible();
  await expect(s).toHaveAttribute('title', 'Grid');
});

test('checked draws the tint, brand border and brand text', async ({ page }) => {
  const style = (s) =>
    seg(page, s).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, border: cs.borderTopColor, color: cs.color };
    });
  const vars = await page.evaluate(() => {
    const probe = document.createElement('span');
    document.body.append(probe);
    const read = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
    const out = { text: read('--baroni-segmented-text-selected'), border: read('--baroni-segmented-border-selected'), bg: read('--baroni-segmented-background-selected') };
    probe.remove();
    return out;
  });
  const c = await style('checked');
  expect(c.color).toBe(vars.text);
  expect(c.border).toBe(vars.border);
  expect(c.bg).toBe(vars.bg);
  expect((await style('default')).bg).toBe('rgba(0, 0, 0, 0)');
});

test('segments fit inside the md track height', async ({ page }) => {
  const h = (await seg(page, 'default').boundingBox()).height;
  expect(Math.round(h)).toBe(34); // 40 - 2 × (2 + 1)
});
