// <baroni-tree> behavior in the built Storybook (WAI-ARIA tree pattern).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tree--overview&viewMode=story&globals=theme:light';
const tree = (page, t) => page.locator(`baroni-tree[data-t="${t}"]`);
const item = (page, t, label) => tree(page, t).locator(`baroni-tree-item[label="${label}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await tree(page, 'default').waitFor();
});

test('is a named tree with levels, positions and expanded state', async ({ page }) => {
  await expect(tree(page, 'default').getByRole('tree', { name: 'Project files' })).toBeVisible();
  const src = item(page, 'default', 'src');
  await expect(src).toHaveRole('treeitem');
  await expect(src).toHaveAccessibleName('src');
  await expect(src).toHaveAttribute('aria-expanded', 'true');
  await expect(src).toHaveAttribute('aria-level', '1');
  await expect(src).toHaveAttribute('aria-posinset', '1');
  await expect(src).toHaveAttribute('aria-setsize', '3');
  await expect(item(page, 'default', 'index.ts')).toHaveAttribute('aria-level', '2');
  await expect(item(page, 'default', 'index.ts')).not.toHaveAttribute('aria-expanded', /.*/);
  // Collapsed children are hidden.
  await expect(item(page, 'default', 'button.ts')).toBeHidden();
});

test('one tab stop; Up and Down move through visible items, Home and End', async ({ page }) => {
  const t = tree(page, 'default');
  expect(await t.locator('baroni-tree-item[tabindex="0"]').count()).toBe(1);
  await item(page, 'default', 'src').evaluate((el) => el.focus());
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'default', 'components')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'default', 'index.ts')).toBeFocused();
  await page.keyboard.press('End');
  await expect(item(page, 'default', 'README.md')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(item(page, 'default', 'src')).toBeFocused();
  // Tab leaves the tree and Shift+Tab comes back to the last item.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(item(page, 'default', 'components')).toBeFocused();
});

test('Right expands then moves to the first child; Left collapses then moves to the parent', async ({ page }) => {
  const comp = item(page, 'default', 'components');
  await comp.evaluate((el) => el.focus());
  await page.keyboard.press('ArrowRight');
  await expect(comp).toHaveAttribute('aria-expanded', 'true');
  await expect(comp).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(item(page, 'default', 'button.ts')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(comp).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(comp).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowLeft');
  await expect(item(page, 'default', 'src')).toBeFocused();
});

test('Enter and clicks toggle parents with selection none; * expands siblings; typing jumps', async ({ page }) => {
  const docs = item(page, 'default', 'docs');
  await docs.evaluate((el) => el.focus());
  await page.keyboard.press('Enter');
  await expect(docs).toHaveAttribute('aria-expanded', 'true');
  await docs.locator('[part="row"]').first().click();
  await expect(docs).toHaveAttribute('aria-expanded', 'false');
  await item(page, 'default', 'index.ts').evaluate((el) => el.focus());
  await page.keyboard.press('*');
  await expect(item(page, 'default', 'components')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('r');
  await expect(item(page, 'default', 'README.md')).toBeFocused();
});

test('single selection: Enter, Space and click select, fire baroni-selection-change and update value', async ({ page }) => {
  const t = tree(page, 'single');
  await expect(item(page, 'single', 'index.ts')).toHaveAttribute('aria-selected', 'true');
  await expect(item(page, 'single', 'README.md')).toHaveAttribute('aria-selected', 'false');
  // The selected item holds the tab stop.
  await expect(item(page, 'single', 'index.ts')).toHaveAttribute('tabindex', '0');
  await t.evaluate((el) => el.addEventListener('baroni-selection-change', (e) => (el.dataset.last = e.detail.value)));
  await item(page, 'single', 'README.md').locator('[part="row"]').first().click();
  await expect(item(page, 'single', 'README.md')).toHaveAttribute('aria-selected', 'true');
  await expect(item(page, 'single', 'index.ts')).toHaveAttribute('aria-selected', 'false');
  await expect(t).toHaveAttribute('data-last', 'README.md');
  expect(await t.evaluate((el) => el.value)).toBe('README.md');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press(' ');
  await expect(item(page, 'single', 'docs')).toHaveAttribute('aria-selected', 'true');
  // Disabled items can be focused but not selected.
  const legacy = item(page, 'single', 'legacy.ts');
  await legacy.evaluate((el) => el.focus());
  await expect(legacy).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await expect(legacy).toHaveAttribute('aria-selected', 'false');
  // Setting value selects an item.
  await t.evaluate((el) => (el.value = 'src'));
  await expect(item(page, 'single', 'src')).toHaveAttribute('aria-selected', 'true');
});

test('clicking the chevron toggles without selecting', async ({ page }) => {
  const docs = item(page, 'single', 'docs');
  await docs.locator('[part="toggle"]').first().click();
  await expect(docs).toHaveAttribute('aria-expanded', 'true');
  await expect(docs).toHaveAttribute('aria-selected', 'false');
});

test('Left expands and moves to the first child; Right collapses and moves to the parent in RTL', async ({ page }) => {
  await tree(page, 'default').evaluate((el) => (el.dir = 'rtl'));
  const comp = item(page, 'default', 'components');
  await comp.evaluate((el) => el.focus());
  await page.keyboard.press('ArrowLeft');
  await expect(comp).toHaveAttribute('aria-expanded', 'true');
  await expect(comp).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(item(page, 'default', 'button.ts')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(comp).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(comp).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowRight');
  await expect(item(page, 'default', 'src')).toBeFocused();
});
