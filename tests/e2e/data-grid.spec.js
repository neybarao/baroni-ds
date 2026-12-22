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

test('resizable: dragging a header edge resizes only that column and fires baroni-column-resize', async ({ page }) => {
  const h = grid(page, 'resize');
  const client = at(page, 'resize', 0, 2);
  const status = at(page, 'resize', 0, 3);
  await h.scrollIntoViewIfNeeded();
  const before = await client.boundingBox();
  const statusBefore = await status.boundingBox();
  const events = [];
  await page.exposeFunction('logResize', (d) => events.push(d));
  await h.evaluate((el) => el.addEventListener('baroni-column-resize', (e) => window.logResize(e.detail)));
  const handle = client.locator('[part="resize-handle"]');
  await expect(handle).toHaveAttribute('aria-hidden', 'true');
  const hb = await handle.boundingBox();
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.mouse.down();
  await page.mouse.move(hb.x + hb.width / 2 + 60, hb.y + hb.height / 2, { steps: 4 });
  await page.mouse.up();
  const after = await client.boundingBox();
  expect(Math.abs(after.width - (before.width + 60))).toBeLessThan(3);
  expect(Math.abs((await status.boundingBox()).width - statusBefore.width)).toBeLessThan(2);
  expect(events).toHaveLength(1);
  expect(events[0].key).toBe('client');
  // The drag did not sort the column.
  await expect(client).not.toHaveAttribute('aria-sort', /.*/);
  expect(await h.evaluate((el) => Object.keys(el.columnWidths))).toEqual(['number', 'client', 'status', 'date', 'amount']);
});

test('resizable: Alt+Left/Right on a header cell resizes the column and announces the width', async ({ page }) => {
  const client = at(page, 'resize', 0, 2);
  await at(page, 'resize', 1, 2).click();
  await page.keyboard.press('ArrowUp');
  await expect(client.getByRole('button', { name: 'Client' })).toBeFocused();
  const before = (await client.boundingBox()).width;
  await page.keyboard.press('Alt+ArrowRight');
  await page.keyboard.press('Alt+ArrowRight');
  expect(Math.round((await client.boundingBox()).width - before)).toBe(32);
  const w = await grid(page, 'resize').evaluate((el) => el.columnWidths.client);
  await expect(grid(page, 'resize').locator('[role="status"]')).toHaveText(`Client: ${w} px`);
  await page.keyboard.press('Alt+ArrowLeft');
  expect(Math.round((await client.boundingBox()).width - before)).toBe(16);
  // Plain arrows still move between cells.
  await page.keyboard.press('ArrowRight');
  await expect(at(page, 'resize', 0, 3).getByRole('button', { name: 'Status' })).toBeFocused();
});

test('editable cells: Enter edits, Enter saves and fires baroni-cell-edit, Escape cancels', async ({ page }) => {
  const g = grid(page, 'edit');
  const client = at(page, 'edit', 1, 1);
  const events = [];
  await page.exposeFunction('logEdit', (d) => events.push(d));
  await g.evaluate((el) => el.addEventListener('baroni-cell-edit', (e) => window.logEdit({ key: e.detail.key, value: e.detail.value, oldValue: e.detail.oldValue })));
  // Only editable cells are announced as editable.
  await expect(client).not.toHaveAttribute('aria-readonly', /.*/);
  await expect(at(page, 'edit', 1, 3)).toHaveAttribute('aria-readonly', 'true');
  await client.click();
  await page.keyboard.press('Enter');
  const editor = client.locator('[part="editor"]');
  await expect(editor).toBeFocused();
  await expect(editor).toHaveAccessibleName('Client, INV-1042');
  await expect(editor).toHaveValue('Acme Corp');
  await page.keyboard.type('Acme Inc');
  // Arrows move inside the text while editing.
  await page.keyboard.press('ArrowLeft');
  await expect(editor).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(editor).toHaveCount(0);
  await expect(client).toHaveText('Acme Inc');
  await expect(client).toBeFocused();
  expect(events).toEqual([{ key: 'client', value: 'Acme Inc', oldValue: 'Acme Corp' }]);
  // Escape throws the draft away.
  await page.keyboard.press('F2');
  await page.keyboard.type('Nope');
  await page.keyboard.press('Escape');
  await expect(client).toHaveText('Acme Inc');
  await expect(client).toBeFocused();
  expect(events).toHaveLength(1);
});

test('editable cells: typing replaces a number, double-click edits, a canceled event keeps the value', async ({ page }) => {
  const g = grid(page, 'edit');
  const amount = at(page, 'edit', 2, 4);
  await amount.click();
  await page.keyboard.type('42');
  const editor = amount.locator('[part="editor"]');
  await expect(editor).toHaveAttribute('type', 'number');
  await expect(editor).toHaveValue('42');
  await page.keyboard.press('Enter');
  await expect(amount).toHaveText('$42.00');
  expect(await g.evaluate((el) => el.rows[1].amount)).toBe(42);
  // A listener can refuse the change.
  await g.evaluate((el) => el.addEventListener('baroni-cell-edit', (e) => e.preventDefault(), { once: true }));
  const client = at(page, 'edit', 2, 1);
  await client.dblclick();
  await expect(client.locator('[part="editor"]')).toBeFocused();
  await page.keyboard.type('Refused');
  await page.keyboard.press('Tab');
  await expect(client).toHaveText('Globex');
  // A cell that is not editable ignores typing.
  await at(page, 'edit', 2, 3).click();
  await page.keyboard.type('x');
  await expect(grid(page, 'edit').locator('[part="editor"]')).toHaveCount(0);
});

test('virtual: renders only the rows in view and reports the full row count', async ({ page }) => {
  const g = grid(page, 'long');
  await g.scrollIntoViewIfNeeded();
  const table = g.getByRole('grid', { name: '5,000 invoices' });
  await expect(table).toHaveAttribute('aria-rowcount', '5001');
  const rendered = await g.locator('tbody tr[part="row"]').count();
  expect(rendered).toBeGreaterThan(5);
  expect(rendered).toBeLessThan(100);
  await expect(g.locator('tbody tr[part="row"]').first()).toHaveAttribute('aria-rowindex', '2');
  // Scrolling renders later rows, still numbered by their place in the whole list.
  await g.evaluate((el) => (el.shadowRoot.querySelector('[part="scroller"]').scrollTop = 20000));
  await expect.poll(() => g.locator('tbody tr[part="row"]').first().getAttribute('aria-rowindex').then(Number)).toBeGreaterThan(400);
  expect(await g.locator('tbody tr[part="row"]').count()).toBeLessThan(100);
});

test('virtual: the rows outside the view do not stretch the page', async ({ page }) => {
  const g = grid(page, 'long');
  await expect(g.locator('tbody tr[part="row"]').nth(3)).toBeAttached();
  const rows = await g.evaluate((el) => el.shadowRoot.querySelector('[part="scroller"]').scrollHeight);
  expect(rows).toBeGreaterThan(50000);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(rows / 2);
});

test('virtual: Ctrl+End and Page Down reach rows that were not rendered; select all covers every row', async ({ page }) => {
  const g = grid(page, 'long');
  await g.scrollIntoViewIfNeeded();
  await at(page, 'long', 1, 1).click();
  await page.keyboard.press('Control+End');
  const last = at(page, 'long', 5000, 5);
  await expect(last).toBeFocused();
  await expect(last.locator('xpath=..')).toHaveAttribute('aria-rowindex', '5001');
  await expect(last).toBeInViewport();
  await page.keyboard.press('Control+Home');
  await expect(at(page, 'long', 0, 0).getByRole('checkbox')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await expect(at(page, 'long', 41, 0).getByRole('checkbox')).toBeFocused();
  await expect(at(page, 'long', 41, 0)).toBeInViewport();
  await page.keyboard.press('Control+a');
  expect(await g.evaluate((el) => el.selectedKeys.length)).toBe(5000);
});

test('horizontal keyboard navigation follows the visual direction in RTL', async ({ page }) => {
  await grid(page, 'single').evaluate((el) => (el.dir = 'rtl'));
  const first = at(page, 'single', 1, 0);
  const second = at(page, 'single', 1, 1);
  expect((await first.boundingBox()).x).toBeGreaterThan((await second.boundingBox()).x);
  await first.click();
  await page.keyboard.press('ArrowLeft');
  await expect(second).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(first).toBeFocused();
});

test('Alt+Left grows and Alt+Right shrinks a column in RTL', async ({ page }) => {
  const h = grid(page, 'resize');
  await h.evaluate((el) => (el.dir = 'rtl'));
  const client = at(page, 'resize', 0, 2);
  await at(page, 'resize', 1, 2).click();
  await page.keyboard.press('ArrowUp');
  await expect(client.getByRole('button', { name: 'Client' })).toBeFocused();
  const before = (await client.boundingBox()).width;
  await page.keyboard.press('Alt+ArrowLeft');
  await page.keyboard.press('Alt+ArrowLeft');
  expect(Math.round((await client.boundingBox()).width - before)).toBe(32);
  const width = await h.evaluate((el) => el.columnWidths.client);
  await expect(h.locator('[role="status"]')).toHaveText(`Client: ${width} px`);
  await page.keyboard.press('Alt+ArrowRight');
  expect(Math.round((await client.boundingBox()).width - before)).toBe(16);
});
