// <baroni-command-menu> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-command-menu--overview&viewMode=story&globals=theme:light';
const menu = (page) => page.locator('baroni-command-menu[data-m="default"]');
const input = (page) => menu(page).getByRole('combobox', { name: 'Command menu' });
const active = (page) => menu(page).locator('baroni-command-item[active]');

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('[data-open="default"]').waitFor();
});

test('the button opens a modal dialog with the search field focused', async ({ page }) => {
  await page.locator('[data-open="default"]').click();
  await expect(menu(page).getByRole('dialog', { name: 'Command menu' })).toBeVisible();
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(menu(page).getByRole('listbox', { name: 'Command menu' })).toBeVisible();
  await expect(menu(page).getByRole('group', { name: 'Navigation' })).toBeVisible();
  await expect(menu(page).getByRole('option')).toHaveCount(8);
});

test('Ctrl+K opens and closes it; Escape closes it and focus returns', async ({ page }) => {
  const button = page.locator('[data-open="default"]');
  await button.focus();
  await page.keyboard.press('Control+k');
  await expect(input(page)).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(menu(page)).not.toHaveAttribute('open', '');
  await page.keyboard.press('Control+k');
  await expect(input(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu(page)).not.toHaveAttribute('open', '');
  await expect(button).toBeFocused();
});

test('the first item is active; arrows move with aria-activedescendant, skip disabled and wrap', async ({ page }) => {
  await page.locator('[data-open="default"]').click();
  await expect(active(page)).toHaveAttribute('value', 'home');
  await expect(active(page)).toHaveAttribute('aria-selected', 'true');
  const descendant = () => input(page).evaluate((el) => el.ariaActiveDescendantElement?.getAttribute('value'));
  expect(await descendant()).toBe('home');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown');
  // home, inbox, calendar, new-project, invite, (archive is disabled) settings
  await expect(active(page)).toHaveAttribute('value', 'settings');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).toHaveAttribute('value', 'home');
  await page.keyboard.press('ArrowUp');
  await expect(active(page)).toHaveAttribute('value', 'theme');
  expect(await descendant()).toBe('theme');
  await expect(input(page)).toBeFocused();
});

test('typing filters by label and keywords, hides empty groups and shows the empty message', async ({ page }) => {
  await page.locator('[data-open="default"]').click();
  await page.keyboard.type('dark');
  await expect(menu(page).getByRole('option')).toHaveCount(1);
  await expect(active(page)).toHaveAttribute('value', 'theme');
  await expect(menu(page).getByRole('group', { name: 'Navigation' })).toBeHidden();
  await input(page).fill('go cal');
  await expect(menu(page).getByRole('option')).toHaveCount(1);
  await expect(active(page)).toHaveAttribute('value', 'calendar');
  await input(page).fill('zzz');
  await expect(menu(page).getByRole('option')).toHaveCount(0);
  await expect(menu(page).getByRole('status')).toHaveText('No results');
});

test('Enter chooses the active item, fires baroni-select and closes', async ({ page }) => {
  await page.locator('[data-open="default"]').click();
  await page.keyboard.type('invite');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-out="default"]')).toHaveText('Chosen: invite');
  await expect(menu(page)).not.toHaveAttribute('open', '');
});

test('a click chooses an item; disabled items do nothing; reopening clears the search', async ({ page }) => {
  await page.locator('[data-open="default"]').click();
  await input(page).fill('project');
  // Playwright waits for aria-disabled elements to become enabled, so force the click.
  await menu(page).locator('baroni-command-item[value="archive"]').click({ force: true });
  await expect(menu(page)).toHaveAttribute('open', '');
  await menu(page).locator('baroni-command-item[value="new-project"]').hover();
  await expect(active(page)).toHaveAttribute('value', 'new-project');
  await menu(page).locator('baroni-command-item[value="new-project"]').click();
  await expect(page.locator('[data-out="default"]')).toHaveText('Chosen: new-project');
  await page.locator('[data-open="default"]').click();
  await expect(input(page)).toHaveValue('');
  await expect(menu(page).getByRole('option')).toHaveCount(8);
});
