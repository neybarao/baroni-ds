// Checks the built CSS in a real browser: themes, density, nesting, rem scaling and reduced motion.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const tokensCss = readFileSync(new URL('../../packages/tokens/dist/css/tokens.css', import.meta.url), 'utf8');

const html = (body, rootAttrs = '') => `<!doctype html><html ${rootAttrs}><head><style>${tokensCss}
  .surface { background: var(--baroni-color-background-surface); }
  .input { background: var(--baroni-input-color-background); }
  .button { block-size: var(--baroni-button-height-md); }
  .space { inline-size: var(--baroni-space-md); }
  .motion { transition: opacity var(--baroni-motion-duration-md) var(--baroni-motion-easing-standard); }
</style></head><body>${body}</body></html>`;

const style = (page, selector, prop) => page.locator(selector).evaluate((el, p) => getComputedStyle(el)[p], prop);

test('light theme is the default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setContent(html('<div class="surface" id="s"></div>'));
  // white surface; Chrome may report oklch() or rgb() for the computed color
  expect(await style(page, '#s', 'backgroundColor')).toMatch(/oklch\(1 0 0\)|rgb\(255, 255, 255\)/);
});

test('data-theme="dark" switches to the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setContent(html('<div class="surface" id="s"></div>', 'data-theme="dark"'));
  expect(await style(page, '#s', 'backgroundColor')).not.toMatch(/oklch\(1 0 0\)|rgb\(255, 255, 255\)/);
});

test('follows the OS dark setting unless light is forced', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setContent(html('<div class="surface" id="s"></div>'));
  const dark = await style(page, '#s', 'backgroundColor');
  expect(dark).not.toMatch(/oklch\(1 0 0\)|rgb\(255, 255, 255\)/);
  await page.setContent(html('<div class="surface" id="s"></div>', 'data-theme="light"'));
  expect(await style(page, '#s', 'backgroundColor')).toMatch(/oklch\(1 0 0\)|rgb\(255, 255, 255\)/);
});

test('a nested dark section updates component tokens too', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setContent(html('<div class="input" id="a"></div><section data-theme="dark"><div class="input" id="b"></div></section>'));
  expect(await style(page, '#a', 'backgroundColor')).not.toBe(await style(page, '#b', 'backgroundColor'));
});

test('density changes control sizes, also in a nested section', async ({ page }) => {
  await page.setContent(
    html(`<div class="button" id="d"></div>
      <div data-density="compact"><div class="button" id="c"></div></div>
      <div data-density="comfortable"><div class="button" id="f"></div></div>`),
  );
  expect(await style(page, '#d', 'height')).toBe('40px');
  expect(await style(page, '#c', 'height')).toBe('32px');
  expect(await style(page, '#f', 'height')).toBe('48px');
});

test('sizes are in rem and follow the root font size', async ({ page }) => {
  await page.setContent(html('<div class="space" id="s"></div>'));
  expect(await style(page, '#s', 'width')).toBe('16px');
  await page.addStyleTag({ content: 'html { font-size: 20px; }' });
  expect(await style(page, '#s', 'width')).toBe('20px');
});

test('reduced motion removes transition durations', async ({ page }) => {
  await page.setContent(html('<div class="motion" id="m"></div>'));
  expect(await style(page, '#m', 'transitionDuration')).toBe('0.15s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await style(page, '#m', 'transitionDuration')).toBe('0s');
});
