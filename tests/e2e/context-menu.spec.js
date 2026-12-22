// <baroni-context-menu> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-context-menu--overview&viewMode=story&globals=theme:light';
const cm = (page) => page.locator('baroni-context-menu[data-c="default"]');
const area = (page) => page.locator('[data-area="default"]');
const menu = (page) => cm(page).getByRole('menu', { name: 'File actions' });

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await area(page).waitFor();
});

test('a right-click opens the menu at the pointer with the first item focused', async ({ page }) => {
  const box = await area(page).boundingBox();
  const x = box.x + 40;
  const y = box.y + 30;
  await page.mouse.click(x, y, { button: 'right' });
  await expect(menu(page)).toBeVisible();
  await expect(cm(page).getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  const m = await menu(page).boundingBox();
  expect(Math.abs(m.x - x)).toBeLessThan(2);
  expect(Math.abs(m.y - y)).toBeLessThan(2);
});

test('the region gets no aria-haspopup or aria-expanded', async ({ page }) => {
  await area(page).click({ button: 'right' });
  await expect(area(page)).not.toHaveAttribute('aria-haspopup', /.*/);
  await expect(area(page)).not.toHaveAttribute('aria-expanded', /.*/);
});

test('Shift+F10 opens it under the focused region; Escape closes and returns focus', async ({ page }) => {
  await area(page).focus();
  await page.keyboard.press('Shift+F10');
  await expect(menu(page)).toBeVisible();
  const a = await area(page).boundingBox();
  const m = await menu(page).boundingBox();
  expect(Math.abs(m.y - (a.y + a.height))).toBeLessThan(2);
  await page.keyboard.press('Escape');
  await expect(menu(page)).toBeHidden();
  await expect(area(page)).toBeFocused();
  await page.keyboard.press('ContextMenu');
  await expect(menu(page)).toBeVisible();
});

test('keyboard chooses an item and fires baroni-select; a left click does not open it', async ({ page }) => {
  await area(page).click();
  await expect(menu(page)).toBeHidden();
  await page.keyboard.press('Shift+F10');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-out="default"]')).toHaveText('Chosen: download');
  await expect(menu(page)).toBeHidden();
  await expect(area(page)).toBeFocused();
});

test('submenus work inside a context menu', async ({ page }) => {
  await area(page).focus();
  await page.keyboard.press('Shift+F10');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(cm(page).getByRole('menuitem', { name: 'Copy link' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-out="default"]')).toHaveText('Chosen: share-link');
});

test('near the bottom-right edge the menu stays inside the viewport', async ({ page }) => {
  await area(page).evaluate((el) => { el.style.position = 'fixed'; el.style.inset = 'auto 0 0 auto'; el.style.inlineSize = '10rem'; el.style.blockSize = '4rem'; });
  const vp = page.viewportSize();
  await page.mouse.click(vp.width - 5, vp.height - 5, { button: 'right' });
  await expect(menu(page)).toBeVisible();
  const m = await menu(page).boundingBox();
  expect(m.x + m.width).toBeLessThanOrEqual(vp.width);
  expect(m.y + m.height).toBeLessThanOrEqual(vp.height);
  expect(m.y).toBeGreaterThanOrEqual(0);
});
