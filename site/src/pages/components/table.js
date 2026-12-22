import { section, example, doDont, note } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-table';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

const setup = (id, extra = '') => `<script>
  customElements.whenDefined('baroni-table').then(() => {
    const table = document.getElementById('${id}');
    table.columns = [
      { key: 'number', label: 'Invoice', rowHeader: true },
      { key: 'client', label: 'Client', sortable: true },
      { key: 'date', label: 'Date', sortable: true },
      { key: 'amount', label: 'Amount', sortable: true, align: 'end',
        render: (row) => row.amount.toLocaleString('en', { style: 'currency', currency: 'USD' }) },
    ];
    table.rows = [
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
  'Columns and rows',
  example({
    layout: 'column',
    html: `<baroni-table id="t-basic" caption="Invoices" bordered sort-key="date" sort-direction="descending"></baroni-table>
${setup('t-basic')}`,
  }),
  'Set <code>columns</code> and <code>rows</code> from JavaScript. Each column names a <code>key</code> of the rows and a <code>label</code>. Mark the column that identifies each row with <code>rowHeader</code>, and align numbers with <code>align: \'end\'</code>. <code>render</code> returns custom content, for example a formatted amount or a badge; sorting still uses the raw value (or <code>sortValue</code>).',
)}
${section(
  'Sizes and stripes',
  example({
    layout: 'column',
    html: `<baroni-table id="t-sm" caption="Invoices" size="sm" striped></baroni-table>
${setup('t-sm')}`,
  }),
  '<code>size</code> sets the row height (<code>sm</code>, <code>md</code>, <code>lg</code>) and follows density. <code>striped</code> helps the eye follow wide rows.',
)}
${section(
  'Sorting on the server',
  example({
    layout: 'column',
    html: `<baroni-table id="t-manual" caption="Invoices" manual-sort></baroni-table>
${setup('t-manual', `
    table.addEventListener('baroni-sort', (event) => {
      const { key, direction } = event.detail;
      // Fetch the sorted page, then set table.rows.
    });`)}`,
  }),
  'With <code>manual-sort</code> the table only updates the header state and fires <code>baroni-sort</code>; load the sorted rows and set <code>rows</code>. Use it together with <a href="../pagination/">pagination</a> for large data sets.',
)}
${section(
  'Empty',
  example({
    layout: 'column',
    html: `<baroni-table id="t-empty" caption="Invoices" bordered>
  <baroni-empty-state slot="empty" size="sm" heading="No invoices yet">Invoices you send appear here.</baroni-empty-state>
</baroni-table>
<script>
  customElements.whenDefined('baroni-table').then(() => {
    document.getElementById('t-empty').columns = [
      { key: 'number', label: 'Invoice' }, { key: 'client', label: 'Client' }, { key: 'amount', label: 'Amount', align: 'end' },
    ];
  });
</script>`,
  }),
  'Without rows the table shows <code>empty-label</code> ("No data") or the <code>empty</code> slot across all columns.',
)}
${section(
  'Best practices',
  doDont(
    'Give every table a <code>caption</code>, even with <code>hide-caption</code>, so screen readers can name it. Keep cells short and put row actions in the last column as buttons or links.',
    'Use a table for layout, or expect spreadsheet behavior: this is a display table, not a data grid with cell editing or keyboard navigation between cells.',
  ),
)}
${note('Wide tables scroll sideways inside their container, and the scroll area becomes a keyboard-focusable region. <code>sticky-header</code> turns that scroll area off, so use it only for tables that fit the width.')}
${referenceSections(tag)}
`;
