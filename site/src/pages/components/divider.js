import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-divider';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Horizontal',
  example({
    html: `
<baroni-divider></baroni-divider>
<baroni-divider strong></baroni-divider>`,
    stack: true,
  }),
  'A horizontal divider takes the full width of its container. Use <code>strong</code> when the default rule gets lost on a busy surface.',
)}
${section(
  'With a label',
  example({ html: `<baroni-divider>or</baroni-divider>` }),
  'A short label sits in the middle. It is read as text, and the lines are hidden from assistive technology.',
)}
${section(
  'Vertical',
  example({
    html: `
<div style="display: flex; align-items: center; gap: 0.5rem">
  <span>Edit</span>
  <baroni-divider orientation="vertical"></baroni-divider>
  <span>Share</span>
</div>`,
  }),
  'A vertical divider takes the height of its flex row, and at least one line of text.',
)}
${section(
  'Best practices',
  doDont(
    'Use spacing and headings first; add a divider when groups still run together.',
    'Stack dividers between every item of a list or use one as the only sign of a grouping that matters.',
  ),
)}
${referenceSections(tag)}
`;
