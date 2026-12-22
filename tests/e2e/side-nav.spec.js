// <baroni-side-nav> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-side-navigation--overview&viewMode=story&globals=theme:light';
const nav = (page, n) => page.locator(`baroni-side-nav[data-n="${n}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await nav(page, 'default').waitFor();
});

test('is a named navigation landmark with lists of links', async ({ page }) => {
  const landmark = nav(page, 'default').getByRole('navigation', { name: 'Main' });
  await expect(landmark).toBeVisible();
  await expect(nav(page, 'default').getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home');
  await expect(nav(page, 'default').getByRole('list', { name: 'Settings' })).toBeVisible();
});

test('current-href marks one link with aria-current=page', async ({ page }) => {
  const n = nav(page, 'default');
  await expect(n.getByRole('link', { name: /Inbox/ })).toHaveAttribute('aria-current', 'page');
  await expect(n.locator('[aria-current="page"]')).toHaveCount(1);
  await n.evaluate((el) => (el.currentHref = '#calendar'));
  await expect(n.getByRole('link', { name: 'Calendar' })).toHaveAttribute('aria-current', 'page');
  await expect(n.getByRole('link', { name: /Inbox/ })).not.toHaveAttribute('aria-current', /.*/);
});

test('a collapsible group is a disclosure button; Enter opens it and shows its links', async ({ page }) => {
  const n = nav(page, 'default');
  const button = n.getByRole('button', { name: 'Projects' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(n.getByRole('link', { name: 'Baroni' })).toBeHidden();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(n.getByRole('link', { name: 'Baroni' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(n.getByRole('link', { name: 'Baroni' })).toBeFocused();
});

test('a group that holds the current page starts open', async ({ page }) => {
  const n = nav(page, 'nested');
  await expect(n.getByRole('button', { name: 'Projects' })).toHaveAttribute('aria-expanded', 'true');
  await expect(n.getByRole('link', { name: 'Website' })).toHaveAttribute('aria-current', 'page');
});

test('Tab moves through the links in order', async ({ page }) => {
  const n = nav(page, 'default');
  await n.getByRole('link', { name: 'Home' }).focus();
  await page.keyboard.press('Tab');
  await expect(n.getByRole('link', { name: /Inbox/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(n.getByRole('button', { name: 'Projects' })).toBeFocused();
});

test('top-level links line up with group buttons and headings', async ({ page }) => {
  const n = nav(page, 'default');
  const start = (loc) => loc.evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
  const link = await start(n.locator('baroni-side-nav-item').first().locator('[part="link"]'));
  expect(link).toBeGreaterThan(0);
  expect(await start(n.getByRole('button', { name: 'Projects' }))).toBe(link);
});
