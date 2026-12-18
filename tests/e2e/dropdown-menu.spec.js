// <baroni-dropdown-menu> behavior in the built Storybook (WAI-ARIA menu button pattern).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-dropdown-menu--overview&viewMode=story&globals=theme:light';
const isOpen = (loc) => loc.evaluate((el) => el.shadowRoot.querySelector('[part="menu"]').matches(':popover-open'));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-dropdown-menu').first().waitFor();
});

test('click opens the menu on the first item and wires aria', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menu', { name: 'Actions', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
});

test('arrow keys, Home and End move focus, skipping disabled items and wrapping', async ({ page }) => {
  await page.getByRole('button', { name: 'Actions', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Download' })).toBeFocused();
  await page.keyboard.press('ArrowDown'); // Archive is disabled
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('s'); // typeahead
  await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
});

test('ArrowUp on the trigger opens on the last item', async ({ page }) => {
  await page.getByRole('button', { name: 'Actions', exact: true }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
});

test('Enter chooses an item: fires baroni-select, closes and returns focus', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-demo] output')).toHaveText('Chose: share');
  await expect.poll(() => isOpen(menu)).toBe(false);
  await expect(trigger).toBeFocused();
});

test('clicking an item chooses it; disabled items do nothing', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  await page.getByRole('button', { name: 'Actions', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Archive' }).click({ force: true }); // aria-disabled: Playwright would wait
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.getByRole('menuitem', { name: 'Download' }).click();
  await expect(page.locator('[data-demo] output')).toHaveText('Chose: download');
  await expect.poll(() => isOpen(menu)).toBe(false);
});

test('Escape closes and returns focus; a click outside closes', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => isOpen(menu)).toBe(false);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.mouse.click(5, 5);
  await expect.poll(() => isOpen(menu)).toBe(false);
});

test('an icon-only trigger names the menu and bottom-end aligns the end edges', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-icon]');
  await page.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();
  const g = await menu.evaluate((el) => ({
    m: el.shadowRoot.querySelector('[part="menu"]').getBoundingClientRect().right,
    a: el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect().right,
  }));
  expect(Math.abs(g.m - g.a)).toBeLessThan(2);
});
