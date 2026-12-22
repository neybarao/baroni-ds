import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-data-grid/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';
import { INVOICES, COLUMNS } from './_table-data.js';

const intro = 'An interactive table: one tab stop, arrow keys move between cells, and rows can be selected.';

const ACTION_COLUMNS = [
  ...COLUMNS.slice(0, 2),
  { key: 'amount', label: 'Amount', align: 'end', render: (r) => r.amount.toLocaleString('en', { style: 'currency', currency: 'USD' }) },
  { key: 'actions', label: 'Actions', render: (r) => html`<baroni-button variant="secondary" size="sm" data-open=${r.number}>Open ${r.number}</baroni-button>` },
];

// Client and amount can be edited; the rows are copies so other examples keep their data.
const EDIT_COLUMNS = COLUMNS.map((c) =>
  c.key === 'client' ? { ...c, editable: true } : c.key === 'amount' ? { ...c, editable: true, editor: 'number' } : c,
);
const EDIT_ROWS = INVOICES.slice(0, 3).map((r) => ({ ...r }));

// 5,000 generated rows for the long list example.
const CLIENTS = ['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark', 'Wayne', 'Wonka'];
const STATUSES = ['Paid', 'Pending', 'Overdue'];
const LONG_ROWS = Array.from({ length: 5000 }, (_, i) => ({
  number: `INV-${String(i + 1).padStart(5, '0')}`,
  client: CLIENTS[i % CLIENTS.length],
  status: STATUSES[i % 3],
  date: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  amount: ((i * 7919) % 20000) + 0.5,
}));

export default { title: 'Components/Data grid', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { selection: 'multiple', size: 'md', striped: false, bordered: true },
  argTypes: {
    selection: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (a) =>
    page(
      'Data grid',
      intro,
      html`<div class="bf-card">
        <baroni-data-grid caption="Invoices" row-key="number" selection=${a.selection} size=${a.size} ?striped=${a.striped} ?bordered=${a.bordered} .columns=${COLUMNS} .rows=${INVOICES}></baroni-data-grid>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Data grid overview',
      intro,
      html`
        ${section(
          'Multiple selection',
          html`${code('selection="multiple"')} adds a checkbox column with select all. Space selects the focused row; Ctrl+A selects every row.`,
          html`<baroni-data-grid data-g="multi" caption="Invoices" row-key="number" selection="multiple" bordered .columns=${COLUMNS} .rows=${INVOICES} .selectedKeys=${['INV-1043']}></baroni-data-grid>`,
        )}
        ${section(
          'Single selection',
          html`${code('selection="single"')}: a click or Space selects one row. Selected rows show a brand bar, not only a tint.`,
          html`<baroni-data-grid data-g="single" caption="Pick an invoice" row-key="number" selection="single" bordered .columns=${COLUMNS} .rows=${INVOICES}></baroni-data-grid>`,
        )}
        ${section(
          'Resizable columns',
          html`With ${code('resizable')}, drag the edge of a header, or press Alt+Left/Right on a header cell (16 pixels per step). ${code('columnWidths')} holds the widths, to save and restore them; ${code('resizable: false')} keeps a column fixed.`,
          html`<baroni-data-grid data-g="resize" caption="Resizable invoices" row-key="number" resizable selection="multiple" bordered .columns=${COLUMNS} .rows=${INVOICES.slice(0, 3)}></baroni-data-grid>`,
        )}
        ${section(
          'Editable cells',
          html`Columns with ${code('editable')} can be changed: Enter, F2 or a double-click edits the value, typing replaces it. Enter or Tab saves, Escape cancels. ${code('baroni-cell-edit')} reports each change and can be canceled.`,
          html`<baroni-data-grid data-g="edit" caption="Editable invoices" row-key="number" bordered .columns=${EDIT_COLUMNS} .rows=${EDIT_ROWS}></baroni-data-grid>`,
        )}
        ${section(
          'Long lists',
          html`With ${code('virtual')}, only the rows in view are in the page, so thousands of rows stay fast. The grid scrolls inside itself and keeps its header in view; keyboard, sorting and selection work across every row. Rows must all have the same height.`,
          html`<baroni-data-grid data-g="long" caption="5,000 invoices" row-key="number" virtual selection="multiple" bordered size="sm" .columns=${COLUMNS} .rows=${LONG_ROWS}></baroni-data-grid>`,
        )}
        ${section(
          'Widgets in cells',
          html`A cell with one button or link puts focus on it; Enter activates it.`,
          html`<baroni-data-grid data-g="actions" caption="Invoices with actions" row-key="number" size="sm" .columns=${ACTION_COLUMNS} .rows=${INVOICES.slice(0, 3)}></baroni-data-grid>`,
        )}
        ${section(
          'Empty',
          '',
          html`<baroni-data-grid data-g="empty" caption="No invoices" selection="multiple" bordered .columns=${COLUMNS} .rows=${[]}></baroni-data-grid>`,
        )}
      `,
      'Components',
    ),
};
