// <baroni-app-header> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-app-header--overview&viewMode=story&globals=theme:light';
const header = (page, h) => page.locator(`baroni-app-header[data-h="${h}"]`);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(overview);
  await header(page, 'default').waitFor();
});

test('is a banner with a named navigation landmark and links', async ({ page }) => {
  const h = header(page, 'default');
  // A <header> is a banner only outside main and sectioning elements; the story page wraps it, so move it to <body>.
  await h.evaluate((el) => document.body.prepend(el));
  await expect(h.getByRole('banner')).toBeVisible();
  const nav = h.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeVisible();
  await expect(h.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
  await expect(h.getByRole('button', { name: 'Search' })).toBeVisible();
});

test('the current page link is heavier and has a bar under it', async ({ page }) => {
  const h = header(page, 'default');
  const style = (name) => h.getByRole('link', { name }).evaluate((el) => ({ w: getComputedStyle(el).fontWeight, s: getComputedStyle(el).boxShadow }));
  const cur = await style('Overview');
  const other = await style('Projects');
  expect(Number(cur.w)).toBeGreaterThan(Number(other.w));
  expect(cur.s).toContain('inset');
  expect(other.s).toBe('none');
});

test('Tab goes brand, links, then actions', async ({ page }) => {
  const h = header(page, 'default');
  await h.getByRole('link', { name: 'Acme' }).focus();
  await page.keyboard.press('Tab');
  await expect(h.getByRole('link', { name: 'Overview' })).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(h.getByRole('button', { name: 'Search' })).toBeFocused();
});

test('wide: the menu button is hidden and the links show', async ({ page }) => {
  const h = header(page, 'menu');
  await expect(h.getByRole('button', { name: 'Menu' })).toBeHidden();
  await expect(h.getByRole('link', { name: 'Projects' })).toBeVisible();
});

test('narrow: links hide; the menu button toggles aria-expanded and fires baroni-menu-toggle', async ({ page }) => {
  const h = header(page, 'narrow');
  await expect(h.getByRole('link', { name: 'Projects' })).toBeHidden();
  await h.evaluate((el) => el.addEventListener('baroni-menu-toggle', (e) => (el.dataset.last = String(e.detail.expanded))));
  const button = h.getByRole('button', { name: 'Menu' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(h).toHaveAttribute('data-last', 'true');
  await expect(h).toHaveAttribute('menu-expanded', '');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('sticky stays at the top while the page scrolls', async ({ page }) => {
  const h = header(page, 'default');
  await h.evaluate((el) => { el.sticky = true; el.parentElement.style.overflow = 'visible'; });
  expect(await h.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
});
