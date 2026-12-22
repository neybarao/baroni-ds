// <baroni-skeleton> rendering in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-skeleton--overview&viewMode=story&globals=theme:light';
const sk = (page, sel) => page.locator(`baroni-skeleton${sel}`);
const boxes = (loc) => loc.evaluate((el) => [...el.shadowRoot.querySelectorAll('[part="base"]')].map((b) => b.getBoundingClientRect()));

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-skeleton').first().waitFor();
});

test('is hidden from assistive technology', async ({ page }) => {
  for (const s of ['text', 'rect', 'circle']) await expect(sk(page, `[data-shape="${s}"]`)).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('[data-region]').getByRole('status')).toHaveText('Loading profile');
});

test('text draws n lines and the last of several is shorter', async ({ page }) => {
  const b = await boxes(sk(page, '[data-shape="text"]'));
  expect(b).toHaveLength(3);
  expect(b[2].width).toBeLessThan(b[0].width * 0.7);
});

test('text lines follow the surrounding font size', async ({ page }) => {
  const sm = (await boxes(sk(page, '[data-font="sm"]')))[0].height;
  const xl = (await boxes(sk(page, '[data-font="2xl"]')))[0].height;
  expect(Math.round(sm)).toBe(14);
  expect(Math.round(xl)).toBe(24);
});

test('circle is round and 40px by default; rect has the default height', async ({ page }) => {
  const c = await sk(page, '[data-shape="circle"]').evaluate((el) => {
    const b = el.shadowRoot.querySelector('[part="base"]');
    return { w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height, r: getComputedStyle(b).borderTopLeftRadius };
  });
  expect(Math.round(c.w)).toBe(40);
  expect(Math.round(c.h)).toBe(40);
  expect(parseFloat(c.r)).toBeGreaterThanOrEqual(20);
  expect(Math.round((await boxes(sk(page, '[data-shape="rect"]')))[0].height)).toBe(64);
});

test('pulses, and stops with reduced motion', async ({ page }) => {
  const anim = () => sk(page, '[data-shape="rect"]').evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="base"]')).animationName);
  expect(await anim()).toBe('pulse');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await anim()).toBe('none');
});
