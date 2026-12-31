import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-checkbox';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'States',
  example({
    layout: 'stack',
    html: `
<baroni-checkbox label="Unchecked"></baroni-checkbox>
<baroni-checkbox label="Checked" checked></baroni-checkbox>
<baroni-checkbox label="Indeterminate" indeterminate></baroni-checkbox>
<baroni-checkbox label="Disabled" disabled></baroni-checkbox>`,
  }),
  'Checked boxes show a check mark and mixed ones a dash, so the state never depends on color alone.',
)}
${section(
  'Help and error text',
  example({
    layout: 'stack',
    html: `
<baroni-checkbox label="Send me product updates" help-text="About once a month."></baroni-checkbox>
<baroni-checkbox label="I accept the terms" required error-text="Accept the terms to continue."></baroni-checkbox>`,
  }),
)}
${section(
  'Sizes',
  example({
    layout: 'stack',
    html: `
<baroni-checkbox size="sm" label="Small" checked></baroni-checkbox>
<baroni-checkbox size="md" label="Medium" checked></baroni-checkbox>
<baroni-checkbox size="lg" label="Large" checked></baroni-checkbox>`,
  }),
  'The box is 16px, or 24px in the large size. Every row is at least 24px high so it is easy to hit.',
)}
${section(
  'Best practices',
  doDont('Use a checkbox for choices that apply when the form is submitted.', 'Use a checkbox for a setting that applies at once. Use a <a href="../switch/">switch</a> instead.'),
)}
${referenceSections(tag)}
`;
