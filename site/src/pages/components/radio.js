import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

export const description = 'Pick exactly one option from a short list. Radios always live inside a radio group.';
export const meta = specMeta('baroni-radio-group') + specMeta('baroni-radio');

export const body = () => `
${section('Import', importSnippet('baroni-radio-group') + '<p>The group import also registers <code>&lt;baroni-radio&gt;</code>.</p>')}
${section(
  'Default',
  example({
    layout: 'stack',
    html: `
<baroni-radio-group label="Delivery" name="delivery" value="standard" help-text="Express arrives in one day.">
  <baroni-radio value="standard" label="Standard"></baroni-radio>
  <baroni-radio value="express" label="Express"></baroni-radio>
  <baroni-radio value="pickup" label="Pick up in store"></baroni-radio>
</baroni-radio-group>`,
  }),
  'The group has one tab stop. Arrow keys move the selection, like native radios.',
)}
${section(
  'Horizontal',
  example({
    layout: 'stack',
    html: `
<baroni-radio-group label="Size" orientation="horizontal" value="m">
  <baroni-radio value="s" label="S"></baroni-radio>
  <baroni-radio value="m" label="M"></baroni-radio>
  <baroni-radio value="l" label="L"></baroni-radio>
</baroni-radio-group>`,
  }),
)}
${section(
  'States',
  example({
    layout: 'grid',
    html: `
<baroni-radio-group label="Plan" required error-text="Choose a plan to continue.">
  <baroni-radio value="free" label="Free"></baroni-radio>
  <baroni-radio value="pro" label="Pro"></baroni-radio>
</baroni-radio-group>
<baroni-radio-group label="Disabled" disabled value="a">
  <baroni-radio value="a" label="Option A"></baroni-radio>
  <baroni-radio value="b" label="Option B"></baroni-radio>
</baroni-radio-group>`,
  }),
)}
${section(
  'Best practices',
  doDont('Use radios for 2 to 5 options that should all be visible.', 'Use radios for long lists. Use a <a href="../select/">select</a> instead.'),
)}
${referenceSections(['baroni-radio-group', 'baroni-radio'])}
`;
