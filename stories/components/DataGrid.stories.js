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
