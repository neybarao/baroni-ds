// <baroni-icon> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const story = (id, args = '') => `/iframe.html?id=components-icon--${id}&viewMode=story&globals=theme:light${args ? `&args=${args}` : ''}`;

/** Opens a story and waits until its icons have rendered with the icon fonts loaded. */
async function open(page, id, args) {
  await page.goto(story(id, args));
  await page.locator('baroni-icon').first().waitFor();
  // Faces load on first use, so wait for every face the rendered icons use (WebKit lists
  // faces that have not started loading as "unloaded", so "nothing loading" is not enough).
  await page.waitForFunction(() => {
    const unquote = (f) => f.replace(/["']/g, '').split(',')[0].trim();
    const used = new Set();
    for (const el of document.querySelectorAll('baroni-icon')) {
      for (const n of el.shadowRoot?.querySelectorAll('[part="glyph"] > span') ?? []) used.add(unquote(getComputedStyle(n).fontFamily));
    }
    const faces = [...document.fonts].filter((f) => used.has(unquote(f.family)));
    return used.size > 0 && faces.length > 0 && faces.every((f) => f.status === 'loaded');
  });
}

test('the ligature turns the name into a single 1em glyph in every variant', async ({ page }) => {
  await open(page, 'overview');
  const widths = await page.$$eval('baroni-icon[name="folder-open"]', (els) =>
    els.map((el) => {
      const glyph = el.shadowRoot.querySelector('[part="glyph"]');
      return { variant: el.variant, width: glyph.getBoundingClientRect().width, host: el.getBoundingClientRect().width };
    }),
  );
  expect(widths.map((w) => w.variant)).toEqual(['line', 'filled', 'duotone']);
  for (const w of widths) expect(Math.abs(w.width - w.host), `${w.variant} glyph is ${w.width}px wide`).toBeLessThan(1);
});

test('sizes follow the icon size tokens', async ({ page }) => {
  await open(page, 'overview');
  const sizes = await page.$$eval('baroni-icon[name="home"]', (els) => els.slice(0, 5).map((el) => [el.size, el.getBoundingClientRect().width]));
  expect(sizes).toEqual([['xs', 16], ['sm', 20], ['md', 24], ['lg', 32], ['xl', 40]]);
  const inherit = await page.$eval('baroni-icon[size="inherit"]', (el) => [el.getBoundingClientRect().width, parseFloat(getComputedStyle(el.parentElement).fontSize)]);
  expect(inherit[0]).toBe(inherit[1]);
});

test('weight changes the stroke of line icons', async ({ page }) => {
  await open(page, 'overview');
  const icons = page.locator('baroni-icon[name="settings"]');
  const thin = await icons.nth(0).screenshot();
  const black = await icons.nth(4).screenshot();
  expect(thin.equals(black)).toBe(false);
  expect(await icons.nth(4).evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('.stroke')).fontWeight)).toBe('900');
});

test('duotone draws a fill layer under the outline', async ({ page }) => {
  await open(page, 'overview');
  const layers = await page.$eval('baroni-icon[variant="duotone"]', (el) =>
    [...el.shadowRoot.querySelector('[part="glyph"]').children].map((c) => [c.className, getComputedStyle(c).fontFamily.replace(/["']/g, ''), getComputedStyle(c).opacity]),
  );
  expect(layers).toEqual([
    ['duotone-base', 'Baroni Duotone Base', '0.26'],
    ['stroke', 'Baroni Stroke', '1'],
  ]);
});

test('flip-rtl mirrors the icon only in right-to-left', async ({ page }) => {
  await open(page, 'overview');
  const transforms = await page.$$eval('baroni-icon[flip-rtl]', (els) => els.map((el) => getComputedStyle(el.shadowRoot.querySelector('[part="glyph"]')).transform));
  expect(transforms).toEqual(['none', 'matrix(-1, 0, 0, 1, 0, 0)']);
});

test('decorative by default, labelled image when label is set', async ({ page }) => {
  await open(page, 'playground', 'name:home');
  const icon = page.locator('baroni-icon');
  await expect(icon).toHaveAttribute('aria-hidden', 'true');
  await expect(icon).not.toHaveAttribute('role', /./);
  await open(page, 'playground', 'name:home;label:Home');
  await expect(page.getByRole('img', { name: 'Home' })).toBeVisible();
  await expect(icon).not.toHaveAttribute('aria-hidden', /./);
});

test('icon color follows the text color', async ({ page }) => {
  await open(page, 'overview');
  const [color, expected] = await page.$eval('baroni-icon[name="info"]', (el) => [getComputedStyle(el).color, el.style.color]);
  expect(expected).toContain('--baroni-color-text-brand');
  expect(color).not.toBe('rgb(0, 0, 0)');
});
