import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-stack';
export const description = 'Layout primitives: baroni-stack, baroni-grid and baroni-container space and size content with tokens, so apps do not write layout CSS by hand.';
export const meta = specMeta(tag);

const box = (label, style = '') => `<div style="padding: var(--baroni-space-sm); border-radius: var(--baroni-radius-md); background: var(--baroni-color-brand-subtle);${style}">${label}</div>`;

export const body = () => `
${section('Import', `${importSnippet('baroni-stack')}${importSnippet('baroni-grid')}${importSnippet('baroni-container')}`)}
${section(
  'Stack',
  example({
    html: `<baroni-stack gap="sm" style="max-inline-size: 20rem">
  <baroni-text-field label="Name"></baroni-text-field>
  <baroni-text-field label="Email" type="email"></baroni-text-field>
  <baroni-stack direction="horizontal" gap="xs" justify="end">
    <baroni-button variant="secondary">Cancel</baroni-button>
    <baroni-button>Save</baroni-button>
  </baroni-stack>
</baroni-stack>`,
  }),
  '<code>baroni-stack</code> puts its children in a column, or a row with <code>direction="horizontal"</code>, with a <code>gap</code> from the space scale (<code>none</code> to <code>3xl</code>, default <code>md</code>). <code>align</code> and <code>justify</code> place them; <code>wrap</code> lets a row break into lines.',
)}
${section(
  'Grid',
  example({
    html: `<baroni-grid min-column="12rem">
  ${box('Card 1')}
  ${box('Card 2')}
  ${box('Card 3')}
  ${box('Card 4')}
</baroni-grid>`,
  }),
  '<code>baroni-grid</code> makes equal columns. Give <code>min-column</code> (a CSS length) and it fits as many columns as the width allows, so it adapts to phones and wide screens without breakpoints; or give a fixed number with <code>columns</code> (1 to 12). A child spans columns with the CSS <code>grid-column</code> property.',
)}
${section(
  'Container',
  example({
    html: `<baroni-container size="sm">
  ${box('Centered, at most 40rem wide, with space at the edges')}
</baroni-container>`,
  }),
  '<code>baroni-container</code> centers page content and limits its width to a breakpoint (<code>sm</code> to <code>2xl</code>, default <code>lg</code>, or <code>full</code>), with inline padding so text never touches the screen edges. <code>flush</code> removes the padding.',
)}
${section(
  'Best practices',
  doDont(
    'Use the gap scale for space between components, and keep the source order the same as the visual order, so reading and Tab order match what people see.',
    'Reorder children with CSS (<code>order</code>, reversed rows) or use <code>baroni-grid</code> for tabular data: use <code>baroni-table</code> for tables.',
  ),
)}
${referenceSections(['baroni-stack', 'baroni-grid', 'baroni-container'])}
`;
