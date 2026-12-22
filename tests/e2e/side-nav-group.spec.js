// <baroni-side-nav-group> in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-side-nav-group--overview&viewMode=story&globals=theme:light';
const group = (page, g) => page.locator(`baroni-side-nav-group[data-g="${g}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await group(page, 'label').waitFor();
});

test('a labeled group names its list and has no button', async ({ page }) => {
  await expect(group(page, 'label').getByRole('list', { name: 'Settings' })).toBeVisible();
  await expect(group(page, 'label').getByRole('button')).toHaveCount(0);
});

test('a collapsible group toggles with a click and fires baroni-toggle', async ({ page }) => {
  const g = group(page, 'collapsible');
  await g.evaluate((el) => el.addEventListener('baroni-toggle', (e) => (el.dataset.last = String(e.detail.expanded))));
  const button = g.getByRole('button', { name: 'Projects' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(g).toHaveAttribute('data-last', 'true');
  await expect(g.getByRole('list', { name: 'Projects' })).toBeVisible();
  // Links in a collapsible group are indented.
  const pad = await g.locator('baroni-side-nav-item').first().locator('[part="link"]').evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
  const btnPad = await button.evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
  expect(pad).toBeGreaterThan(btnPad);
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = group(page, 'collapsible').locator('.chevron svg');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
