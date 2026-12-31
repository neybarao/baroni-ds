// <baroni-table> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-table--overview&viewMode=story&globals=theme:light';
const tb = (page, name) => page.locator(`baroni-table[data-t="${name}"]`);
const column = (loc, i) => loc.evaluate((el, i) => [...el.shadowRoot.querySelectorAll('tbody tr')].map((tr) => tr.children[i].textContent.trim()), i);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-table').first().waitFor();
});

test('is a table named by its caption, with column and row headers', async ({ page }) => {
  const t = tb(page, 'sort');
  const table = t.getByRole('table', { name: 'Invoices' });
  await expect(table).toBeVisible();
  await expect(t.getByRole('columnheader')).toHaveCount(5);
  await expect(t.getByRole('rowheader', { name: 'INV-1042' })).toBeVisible();
  await expect(t.getByRole('row')).toHaveCount(6);
});

test('a badge does not make its row taller than the grid', async ({ page }) => {
  const heights = await tb(page, 'sort').evaluate((el) => [...el.shadowRoot.querySelectorAll('tbody tr')].map((tr) => tr.getBoundingClientRect().height));
  expect(heights).toHaveLength(5);
  // 24px line + 2 x 8px padding, plus the 1px line, of which a row may hold only half.
  for (const h of heights) expect([40, 40.5, 41]).toContain(h);
});

test('sorts ascending, then descending, with aria-sort and empty values last', async ({ page }) => {
  const t = tb(page, 'sort');
  await t.evaluate((el) => el.addEventListener('baroni-sort', (e) => (window.__sorts = [...(window.__sorts || []), e.detail])));
  await t.getByRole('button', { name: 'Date' }).click();
  await expect(t.getByRole('columnheader', { name: 'Date' })).toHaveAttribute('aria-sort', 'ascending');
  expect(await column(t, 3)).toEqual(['2026-11-18', '2026-12-01', '2026-12-04', '2026-12-09', '']);
  await t.getByRole('button', { name: 'Date' }).click();
  await expect(t.getByRole('columnheader', { name: 'Date' })).toHaveAttribute('aria-sort', 'descending');
  expect(await column(t, 3)).toEqual(['2026-12-09', '2026-12-04', '2026-12-01', '2026-11-18', '']);
  expect(await page.evaluate(() => window.__sorts)).toEqual([
    { key: 'date', direction: 'ascending' },
    { key: 'date', direction: 'descending' },
  ]);
  // Other columns lose aria-sort; unsortable columns have no button.
  await t.getByRole('button', { name: 'Amount' }).click();
  await expect(t.getByRole('columnheader', { name: 'Date' })).not.toHaveAttribute('aria-sort', /.+/);
  expect(await column(t, 4)).toEqual(['$95.00', '$860.50', '$1,200.00', '$3,150.00', '$12,400.00']);
  await expect(t.getByRole('columnheader', { name: 'Invoice' }).getByRole('button')).toHaveCount(0);
});

test('sorts by the raw value, not the rendered text, and text in natural order', async ({ page }) => {
  const t = tb(page, 'sort');
  await t.getByRole('button', { name: 'Client' }).click();
  expect(await column(t, 1)).toEqual(['Acme Corp', 'Globex', 'Hooli', 'Initech', 'Umbrella']);
});

test('a canceled baroni-sort keeps the order', async ({ page }) => {
  const t = tb(page, 'sort');
  await t.evaluate((el) => el.addEventListener('baroni-sort', (e) => e.preventDefault()));
  const before = await column(t, 1);
  await t.getByRole('button', { name: 'Client' }).click();
  expect(await column(t, 1)).toEqual(before);
  await expect(t.getByRole('columnheader', { name: 'Client' })).not.toHaveAttribute('aria-sort', /.+/);
});

test('manual-sort marks the column but keeps the row order', async ({ page }) => {
  const t = tb(page, 'manual');
  await expect(t.getByRole('columnheader', { name: 'Client' })).toHaveAttribute('aria-sort', 'ascending');
  expect(await column(t, 1)).toEqual(['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli']);
  await t.getByRole('button', { name: 'Client' }).click();
  await expect(t.getByRole('columnheader', { name: 'Client' })).toHaveAttribute('aria-sort', 'descending');
  expect(await column(t, 1)).toEqual(['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli']);
});

test('shows the empty label or the empty slot across all columns', async ({ page }) => {
  await expect(tb(page, 'empty').getByRole('cell', { name: 'No data' })).toBeVisible();
  const cell = tb(page, 'empty').locator('td.empty');
  await expect(cell).toHaveAttribute('colspan', '5');
  await expect(tb(page, 'empty-slot').getByText('No results')).toBeVisible();
});

test('a hidden caption still names the table', async ({ page }) => {
  const t = tb(page, 'empty-slot');
  await expect(t.getByRole('table', { name: 'Search results' })).toBeAttached();
  const box = await t.locator('caption').boundingBox();
  expect(box.width).toBeLessThanOrEqual(1);
});

test('a table wider than its container scrolls in a focusable region', async ({ page }) => {
  const narrow = tb(page, 'narrow').locator('[part="scroller"]');
  await expect(narrow).toHaveAttribute('tabindex', '0');
  await expect(tb(page, 'narrow').getByRole('region', { name: 'Invoices' })).toBeVisible();
  await expect(tb(page, 'sort').locator('[part="scroller"]')).not.toHaveAttribute('tabindex', /.*/);
});

test('size changes the row height', async ({ page }) => {
  const h = (name) => tb(page, name).locator('tbody tr').first().evaluate((r) => r.getBoundingClientRect().height);
  expect(await h('sm')).toBeLessThan(await h('lg'));
});

test('end-aligned columns align to the left in RTL', async ({ page }) => {
  const cell = tb(page, 'rtl').locator('tbody tr').first().locator('td').last();
  expect(await cell.evaluate((el) => getComputedStyle(el).textAlign)).toBe('end');
  expect(await column(tb(page, 'rtl'), 4)).toEqual(['$12,400.00', '$3,150.00', '$1,200.00', '$860.50', '$95.00']);
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = tb(page, 'sort').locator('.sort-icon.idle').first();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});

test('the labels of sortable and plain headers line up', async ({ page }) => {
  const tops = await tb(page, 'sort').evaluate((el) =>
    [...el.shadowRoot.querySelectorAll('thead th')].map((th) => {
      const text = document.createTreeWalker(th, NodeFilter.SHOW_TEXT, (n) => (n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)).nextNode();
      const range = document.createRange();
      range.selectNode(text);
      return range.getBoundingClientRect().top;
    }),
  );
  expect(tops).toHaveLength(5);
  for (const top of tops) expect(Math.abs(top - tops[0])).toBeLessThanOrEqual(0.5);
});
