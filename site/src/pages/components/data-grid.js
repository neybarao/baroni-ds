import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-data-grid';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

const setup = (id, extra = '') => `<script>
  customElements.whenDefined('baroni-data-grid').then(() => {
    const grid = document.getElementById('${id}');
    grid.columns = [
      { key: 'number', label: 'Invoice', rowHeader: true },
      { key: 'client', label: 'Client', sortable: true },
      { key: 'date', label: 'Date', sortable: true },
      { key: 'amount', label: 'Amount', sortable: true, align: 'end',
        render: (row) => row.amount.toLocaleString('en', { style: 'currency', currency: 'USD' }) },
    ];
    grid.rows = [
      { number: 'INV-1042', client: 'Acme Corp', date: '2026-12-01', amount: 1200 },
      { number: 'INV-1043', client: 'Globex', date: '2026-12-04', amount: 860.5 },
      { number: 'INV-1044', client: 'Initech', date: '2026-11-18', amount: 3150 },
      { number: 'INV-1045', client: 'Umbrella', date: '2026-12-09', amount: 95 },
    ];${extra}
  });
</script>`;

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Multiple selection',
  example({
    layout: 'column',
    html: `<baroni-data-grid id="g-multi" caption="Invoices" selection="multiple" row-key="number" bordered></baroni-data-grid>
${setup('g-multi', "\n    grid.addEventListener('baroni-selection-change', (e) => console.log(e.detail.selectedKeys));")}`,
  }),
  'The grid takes the same <code>columns</code> and <code>rows</code> as <a href="../table/">table</a>. <code>selection="multiple"</code> adds a checkbox column with select all; <code>row-key</code> names the property that identifies each row in <code>selectedKeys</code>. Tab into the grid, move with the arrow keys and press Space to select a row.',
)}
${section(
  'Resizable columns',
  example({
    layout: 'column',
    html: `<baroni-data-grid id="g-resize" caption="Invoices" row-key="number" resizable bordered></baroni-data-grid>
${setup('g-resize', `
    grid.addEventListener('baroni-column-resize', () => localStorage.setItem('invoice-widths', JSON.stringify(grid.columnWidths)));`)}`,
  }),
  'With <code>resizable</code>, drag the edge of a header to change a column, or press Alt+Right / Alt+Left on a header cell. Only that column changes; once a column is resized the grid uses fixed widths and scrolls sideways when it gets wider than its container. <code>baroni-column-resize</code> fires with the key and width, and <code>columnWidths</code> holds every width, so you can save it and set it back later. Use <code>resizable: false</code> on a column to keep it fixed and <code>minWidth</code> (pixels, default 48) to set its narrowest width.',
)}
${section(
  'Editable cells',
  example({
    layout: 'column',
    html: `<baroni-data-grid id="g-edit" caption="Invoices" row-key="number" bordered></baroni-data-grid>
${setup('g-edit', `
    grid.columns = grid.columns.map((c) =>
      c.key === 'client' ? { ...c, editable: true } : c.key === 'amount' ? { ...c, editable: true, editor: 'number' } : c);
    grid.addEventListener('baroni-cell-edit', (e) => console.log(e.detail.key, e.detail.oldValue, '→', e.detail.value));`)}`,
  }),
  'Set <code>editable: true</code> on a column to let people change its cells. On an editable cell, Enter, F2 or a double-click opens an input with the value selected, and typing a character starts over with that character. Enter or Tab saves, Escape cancels and puts focus back on the cell; while editing, the arrow keys move inside the text. <code>editor: \'number\'</code> uses a number input. Each saved change fires <code>baroni-cell-edit</code> with <code>{ row, key, value, oldValue }</code> and then updates the row; call <code>preventDefault()</code> to keep the old value (for example when your server refuses it). Cells of other columns get <code>aria-readonly</code>, so screen readers can tell which ones can be edited. The input is named by <code>edit-label</code>, "{column}, {row}" by default.',
)}
${section(
  'Long lists',
  example({
    layout: 'column',
    html: `<baroni-data-grid id="g-long" caption="5,000 invoices" row-key="number" virtual selection="multiple" bordered size="sm"></baroni-data-grid>
<script>
  customElements.whenDefined('baroni-data-grid').then(() => {
    const grid = document.getElementById('g-long');
    grid.columns = [
      { key: 'number', label: 'Invoice', rowHeader: true },
      { key: 'client', label: 'Client', sortable: true },
      { key: 'amount', label: 'Amount', sortable: true, align: 'end' },
    ];
    const clients = ['Acme Corp', 'Globex', 'Initech', 'Umbrella'];
    grid.rows = Array.from({ length: 5000 }, (_, i) => ({
      number: 'INV-' + String(i + 1).padStart(5, '0'),
      client: clients[i % clients.length],
      amount: (i * 7919) % 20000,
    }));
  });
</script>`,
  }),
  'With <code>virtual</code>, the grid puts only the rows in view (plus a few around them) in the page, so lists with thousands of rows stay fast. It scrolls inside itself, 70% of the window tall by default (set a height on <code>::part(scroller)</code> to change it), and keeps the header in view. Keyboard navigation, sorting, selection and editing work across every row: Ctrl+End or Page Down scroll to rows that were not rendered yet. Screen readers get the full count through <code>aria-rowcount</code> and each row\'s place through <code>aria-rowindex</code>. Every row must have the same height, so keep cells to one line. Find in page (Ctrl+F) only sees the rendered rows; add your own search or filter for long lists.',
)}
${section(
  'Single selection',
  example({
    layout: 'column',
    html: `<baroni-data-grid id="g-single" caption="Pick an invoice" selection="single" row-key="number" bordered></baroni-data-grid>
${setup('g-single')}`,
  }),
  'With <code>selection="single"</code> a click or Space selects one row. Selected rows get a tint and a brand bar at the start, so the state does not depend on color.',
)}
${section(
  'Keyboard',
  `<table><thead><tr><th>Key</th><th>Action</th></tr></thead><tbody>
<tr><td>Arrow keys</td><td>Move one cell (left and right are mirrored in right-to-left pages)</td></tr>
<tr><td>Home / End</td><td>First or last cell of the row</td></tr>
<tr><td>Ctrl+Home / Ctrl+End</td><td>First or last cell of the grid</td></tr>
<tr><td>Page Up / Page Down</td><td>Move 10 rows</td></tr>
<tr><td>Enter or Space on a header</td><td>Sort by that column</td></tr>
<tr><td>Space on a cell</td><td>Select the row</td></tr>
<tr><td>Ctrl+A</td><td>Select all rows (multiple selection)</td></tr>
<tr><td>Shift+Up / Shift+Down</td><td>Move to the next row and add it to the selection, from the last selected row (multiple selection)</td></tr>
<tr><td>Shift+Space</td><td>Select every row from the last selected row to this one (multiple selection)</td></tr>
<tr><td>Alt+Right / Alt+Left</td><td>On a header cell: widen or narrow the column by 16 pixels (with <code>resizable</code>; mirrored in RTL)</td></tr>
</tbody></table>`,
  'The grid is one tab stop: Tab moves past it and returns to the last focused cell. A cell with a button or link focuses it directly; keep one widget per cell.',
)}
${section(
  'Best practices',
  doDont(
    'Use a data grid when people act on rows: select several to delete or export, or move through many cells by keyboard.',
    'Use it to only show data: a plain table is simpler to read with a screen reader and has no extra keys to learn.',
  ),
)}
${referenceSections([tag])}
`;
