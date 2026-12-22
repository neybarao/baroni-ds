import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-empty-state';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'First use',
  example({
    html: `
<baroni-empty-state heading="No invoices yet">
  Invoices you send will show up here, with their payment status.
  <baroni-button slot="actions" variant="primary">Create invoice</baroni-button>
  <baroni-button slot="actions" variant="secondary">Import</baroni-button>
</baroni-empty-state>`,
  }),
  'Say what will appear here and offer the first step. Keep one primary action, and at most one more.',
)}
${section(
  'No results',
  example({
    html: `
<baroni-empty-state size="sm" icon="search" heading="No results for “tax”">
  Check the spelling or try other words.
</baroni-empty-state>`,
  }),
  'Use <code>size="sm"</code> inside a card, a table or a panel. After a search or a filter, also announce the result in a live region.',
)}
${section(
  'Best practices',
  doDont(
    'Write a heading that says what is empty ("No invoices yet") and one or two sentences on what to do.',
    'Blame the person ("You have no data") or leave the space blank with no explanation.',
  ),
)}
${referenceSections(tag)}
`;
