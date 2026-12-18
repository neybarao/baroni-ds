// <baroni-breadcrumb-item> kinds in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-breadcrumb-item--overview&viewMode=story&globals=theme:light';
const item = (page, k) => page.locator(`baroni-breadcrumb-item[data-kind="${k}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-breadcrumb-item').first().waitFor();
});

test('href renders a link; current renders text with aria-current', async ({ page }) => {
  await expect(item(page, 'link').getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#a');
  await expect(item(page, 'current').getByRole('link')).toHaveCount(0);
  expect(await item(page, 'current').evaluate((el) => el.shadowRoot.querySelector('[part="link"]').getAttribute('aria-current'))).toBe('page');
});

test('the current page uses the current color and weight', async ({ page }) => {
  const style = (k) => item(page, k).evaluate((el) => {
    const s = getComputedStyle(el.shadowRoot.querySelector('[part="link"]'));
    return { color: s.color, weight: s.fontWeight };
  });
  const link = await style('link');
  const current = await style('current');
  expect(current.color).not.toBe(link.color);
  expect(Number(current.weight)).toBeGreaterThan(Number(link.weight));
});

test('hover underlines a link', async ({ page }) => {
  const link = item(page, 'link').getByRole('link', { name: 'Projects' });
  await link.hover();
  expect(await item(page, 'link').evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('a')).textDecorationLine)).toBe('underline');
});
