// What visitors do on the landing page and in the docs.
import { test, expect, open, ready } from './fixtures.js';

const phone = { width: 390, height: 844 };

test('landing: brand color, corners and density restyle the page, and Reset brings it back', async ({ page }) => {
  await open(page);
  const root = page.locator('html');
  const brand = page.locator('[data-brand-value]').first();
  const before = await brand.textContent();
  await page.locator('.seed:has([value="#0f766e"])').first().click();
  await expect(brand).not.toHaveText(before);
  await page.locator('[data-control="radius"] baroni-segment[value="round"]').click();
  await expect(root).toHaveAttribute('data-corners', 'round');
  await page.locator('[data-control="density"] baroni-segment[value="compact"]').click();
  await expect(root).toHaveAttribute('data-density', 'compact');
  await expect(page.locator('[data-playground-link]')).toHaveAttribute('href', /playground\/#.*seed=/);

  await page.locator('[data-reset]').click();
  await expect(brand).toHaveText(before);
  await expect(root).toHaveAttribute('data-corners', 'default');
  await expect(root).toHaveAttribute('data-density', 'default');
});

test('landing: the menu works on a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page);
  await page.locator('.top').getByRole('button', { name: /navigation|menu/i }).click();
  const drawer = page.locator('#top-drawer');
  await expect(drawer).toHaveJSProperty('open', true);
  await drawer.locator('baroni-side-nav-item', { hasText: 'Playground' }).click();
  await expect(page).toHaveURL(/\/playground\/$/);
});

test('landing: the command menu finds a docs page', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Control+k');
  await expect(page.locator('#site-commands')).toHaveJSProperty('open', true);
  await page.keyboard.type('accordion');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/components\/accordion\/$/);
});

test('docs: search filters the pages and Enter opens the first', async ({ page }) => {
  await open(page, 'introduction/');
  await page.keyboard.press('/');
  await page.keyboard.type('tooltip');
  await expect(page.locator('#sidebar li:visible')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/components\/tooltip\/$/);
});

test('docs: density stays from page to page, and does not leak into the landing page', async ({ page }) => {
  await open(page, 'introduction/');
  await page.locator('[data-density-choice="compact"]').click();
  await page.locator('.pager-link.next').click();
  await expect(page).not.toHaveURL(/\/introduction\/$/);
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
  await expect(page.locator('[data-density-choice="compact"]')).toHaveAttribute('aria-pressed', 'true');
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-density', 'default');
});

test('docs: the navigation opens and closes on a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await open(page, 'introduction/');
  const sidebar = page.locator('#sidebar');
  await expect(sidebar).toBeHidden();
  await page.locator('.menu-button').click();
  await expect(sidebar).toBeVisible();
  // The last page of the list can be scrolled to.
  const last = sidebar.locator('li a').last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  await page.locator('.menu-button').click();
  await expect(sidebar).toBeHidden();
});
