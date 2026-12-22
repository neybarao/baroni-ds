// <baroni-data-grid> behavior in the built Storybook (WAI-ARIA grid pattern).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-data-grid--overview&viewMode=story&globals=theme:light';
const grid = (page, g) => page.locator(`baroni-data-grid[data-g="${g}"]`);
const at = (page, g, r, c) => grid(page, g).locator(`[data-r="${r}"][data-c="${c}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await grid(page, 'multi').waitFor();
});

test('is a grid named by its caption, multiselectable, with selectable rows', async ({ page }) => {
  const g = grid(page, 'multi').getByRole('grid', { name: 'Invoices' });
  await expect(g).toHaveAttribute('aria-multiselectable', 'true');
  await expect(g.getByRole('row')).toHaveCount(6);
  await expect(g.getByRole('row', { selected: true })).toHaveCount(1);
  await expect(g.getByRole('gridcell').first()).toBeVisible();
  await expect(grid(page, 'multi').getByRole('checkbox', { name: 'Select INV-1043' })).toBeChecked();
});

test('has one tab stop that arrow keys move between cells', async ({ page }) => {
  const h = grid(page, 'single');
  await expect(h.locator('[tabindex="0"]')).toHaveCount(1);
  await at(page, 'single', 1, 0).click();
  await expect(at(page, 'single', 1, 0)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(at(page, 'single', 1, 1)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(at(page, 'single', 2, 1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(at(page, 'single', 2, 4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(at(page, 'single', 2, 0)).toBeFocused();
  await page.keyboard.press('Control+End');
  await expect(at(page, 'single', 5, 4)).toBeFocused();
  await page.keyboard.press('PageUp');
  await expect(at(page, 'single', 0, 4).getByRole('button')).toBeFocused();
  await expect(h.locator('[tabindex="0"]')).toHaveCount(1);
  // Tab leaves the grid; Shift+Tab comes back to the last cell.
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(at(page, 'single', 0, 4).getByRole('button')).toBeFocused();
});

test('sortable headers are reached with the arrows and sort with Enter', async ({ page }) => {
  await at(page, 'single', 1, 1).click();
  await page.keyboard.press('ArrowUp');
  const b = at(page, 'single', 0, 1).getByRole('button', { name: 'Client' });
  await expect(b).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(at(page, 'single', 0, 1)).toHaveAttribute('aria-sort', 'ascending');
  await page.keyboard.press('Enter');
  await expect(at(page, 'single', 0, 1)).toHaveAttribute('aria-sort', 'descending');
  await expect(at(page, 'single', 1, 1)).toHaveText('Umbrella');
});

test('single selection: click and Space select one row and fire baroni-selection-change', async ({ page }) => {
  const h = grid(page, 'single');
  await h.evaluate((el) => {
    el.dataset.log = '';
    el.addEventListener('baroni-selection-change', (e) => (el.dataset.log += JSON.stringify(e.detail.selectedKeys) + ';'));
  });
  await at(page, 'single', 2, 1).click();
  await expect(h.getByRole('row', { selected: true })).toHaveCount(1);
  await expect(h.locator('tbody tr').nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(h.locator('tbody tr').nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(h.locator('tbody tr').nth(1)).toHaveAttribute('aria-selected', 'false');
  await expect(h).toHaveAttribute('data-log', '["INV-1043"];["INV-1044"];');
});

test('multiple selection: checkboxes, Space, select all and Ctrl+A', async ({ page }) => {
  const h = grid(page, 'multi');
  const all = h.getByRole('checkbox', { name: 'Select all rows' });
  expect(await all.evaluate((el) => el.indeterminate)).toBe(true);
  await h.getByRole('checkbox', { name: 'Select INV-1042' }).click();
  expect(await h.evaluate((el) => el.selectedKeys)).toEqual(['INV-1043', 'INV-1042']);
  await at(page, 'multi', 3, 2).click();
  await page.keyboard.press(' ');
  await expect(h.getByRole('row', { selected: true })).toHaveCount(3);
  await page.keyboard.press('Control+a');
  await expect(h.getByRole('row', { selected: true })).toHaveCount(5);
  await expect(all).toBeChecked();
  await all.click();
  await expect(h.getByRole('row', { selected: true })).toHaveCount(0);
  expect(await h.evaluate((el) => el.selectedRows.length)).toBe(0);
});

test('a cell with a button focuses the button; Enter activates it, arrows still move', async ({ page }) => {
  const h = grid(page, 'actions');
  await h.evaluate((el) => {
    el.dataset.opened = '';
    el.addEventListener('click', (e) => {
      const b = e.composedPath().find((n) => n.dataset?.open);
      if (b) el.dataset.opened += b.dataset.open;
    });
  });
  await at(page, 'actions', 1, 2).click();
  await page.keyboard.press('ArrowRight');
  const open = h.getByRole('button', { name: 'Open INV-1042' });
  await expect(open).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(h).toHaveAttribute('data-opened', 'INV-1042');
  await page.keyboard.press('ArrowDown');
  await expect(h.getByRole('button', { name: 'Open INV-1043' })).toBeFocused();
  await expect(h.locator('[tabindex="0"]')).toHaveCount(1);
  // The other buttons are out of the tab order: Tab leaves the grid.
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('baroni-data-grid')?.dataset.g ?? null)).not.toBe('actions');
});

test('an empty grid keeps the header reachable and shows the empty label', async ({ page }) => {
  const h = grid(page, 'empty');
  await expect(h.getByText('No data')).toBeVisible();
  await expect(h.locator('[tabindex="0"]')).toHaveCount(1);
  await expect(h.getByRole('checkbox', { name: 'Select all rows' })).toHaveAttribute('tabindex', '0');
});

test('multiple selection: Shift+click, Shift+arrows and Shift+Space select a range of rows', async ({ page }) => {
  const h = grid(page, 'multi');
  await h.evaluate((el) => (el.selectedKeys = []));
  const boxes = h.getByRole('checkbox', { name: /^Select (?!all)/ });
  await boxes.nth(0).click();
  await boxes.nth(3).click({ modifiers: ['Shift'] });
  await expect(h.getByRole('row', { selected: true })).toHaveCount(4);
  await expect(boxes.nth(3)).toBeChecked();
  await expect(boxes.nth(4)).not.toBeChecked();

  await h.evaluate((el) => (el.selectedKeys = []));
  await at(page, 'multi', 2, 2).click();
  await page.keyboard.press(' '); // row 2 selected, anchor
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(h.getByRole('row', { selected: true })).toHaveCount(3);
  await expect(at(page, 'multi', 4, 2)).toBeFocused();

  await h.evaluate((el) => (el.selectedKeys = []));
  await at(page, 'multi', 1, 2).click();
  await page.keyboard.press(' ');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Shift+ ');
  await expect(h.getByRole('row', { selected: true })).toHaveCount(3);
});
