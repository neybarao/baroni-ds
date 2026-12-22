import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-table/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import '../../packages/components/src/molecules/baroni-empty-state/index.ts';
import { page, section, code } from '../foundations/_shared.js';
import { INVOICES, COLUMNS } from './_table-data.js';

const intro = 'Shows data in rows and columns, with sortable columns.';

export default { title: 'Components/Table', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { size: 'md', striped: false, bordered: true, hideCaption: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Table',
      intro,
      html`<div class="bf-card">
        <baroni-table caption="Invoices" size=${a.size} ?striped=${a.striped} ?bordered=${a.bordered} ?hide-caption=${a.hideCaption} .columns=${COLUMNS} .rows=${INVOICES}></baroni-table>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Table overview',
      intro,
      html`
        ${section(
          'Sortable',
          html`Columns with ${code('sortable')} get a header button. Press it to sort; press again to reverse. Empty values stay last.`,
          html`<baroni-table data-t="sort" caption="Invoices" bordered .columns=${COLUMNS} .rows=${INVOICES}></baroni-table>`,
        )}
        ${section(
          'Sizes and stripes',
          html`${code('size')} changes the row height; ${code('striped')} tints every other row.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg)">
            <baroni-table data-t="sm" caption="Small" size="sm" striped .columns=${COLUMNS} .rows=${INVOICES}></baroni-table>
            <baroni-table data-t="lg" caption="Large" size="lg" .columns=${COLUMNS} .rows=${INVOICES.slice(0, 2)}></baroni-table>
          </div>`,
        )}
        ${section(
          'Manual sort',
          html`With ${code('manual-sort')} the rows keep their order and ${code('baroni-sort')} tells you what to load.`,
          html`<baroni-table data-t="manual" caption="Server sorted" manual-sort sort-key="client" .columns=${COLUMNS} .rows=${INVOICES}></baroni-table>`,
        )}
        ${section(
          'Empty',
          html`Without rows the table shows ${code('empty-label')} or the ${code('empty')} slot.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg)">
            <baroni-table data-t="empty" caption="No invoices" bordered .columns=${COLUMNS} .rows=${[]}></baroni-table>
            <baroni-table data-t="empty-slot" caption="Search results" hide-caption bordered .columns=${COLUMNS} .rows=${[]}>
              <baroni-empty-state slot="empty" size="sm" heading="No results">Try another search.</baroni-empty-state>
            </baroni-table>
          </div>`,
        )}
        ${section(
          'Narrow container',
          html`A table wider than its container scrolls sideways; the scroll area becomes a focusable region.`,
          html`<div style="max-inline-size:20rem"><baroni-table data-t="narrow" caption="Invoices" bordered .columns=${COLUMNS} .rows=${INVOICES}></baroni-table></div>`,
        )}
        ${section(
          'Right to left',
          '',
          html`<div dir="rtl"><baroni-table data-t="rtl" caption="Invoices" bordered sort-key="amount" sort-direction="descending" .columns=${COLUMNS} .rows=${INVOICES}></baroni-table></div>`,
        )}
      `,
      'Components',
    ),
};
