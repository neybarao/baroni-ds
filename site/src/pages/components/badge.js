import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-badge';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Variants',
  example({
    html: `
<baroni-badge>Draft</baroni-badge>
<baroni-badge variant="brand">New</baroni-badge>
<baroni-badge variant="info">In review</baroni-badge>
<baroni-badge variant="success">Paid</baroni-badge>
<baroni-badge variant="warning">Expiring</baroni-badge>
<baroni-badge variant="danger">Failed</baroni-badge>`,
  }),
  'Pick the variant from the meaning of the text. The text must say the same thing, so the status never depends on color alone.',
)}
${section(
  'Solid',
  example({
    html: `
<baroni-badge appearance="solid">Draft</baroni-badge>
<baroni-badge variant="brand" appearance="solid">New</baroni-badge>
<baroni-badge variant="success" appearance="solid">Paid</baroni-badge>
<baroni-badge variant="danger" appearance="solid">Failed</baroni-badge>`,
  }),
  'Use <code>appearance="solid"</code> sparingly, for the one status in a view that must stand out.',
)}
${section(
  'With an icon',
  example({
    html: `
<baroni-badge variant="success" icon="check-circle">Paid</baroni-badge>
<baroni-badge variant="warning" icon="warning">Expiring</baroni-badge>
<baroni-badge variant="danger" icon="error">Failed</baroni-badge>`,
  }),
)}
${section(
  'Sizes',
  example({
    html: `
<baroni-badge size="sm" variant="brand">Small</baroni-badge>
<baroni-badge size="md" variant="brand">Medium</baroni-badge>`,
  }),
  'Small is 20px high and medium 24px. Badges are labels, not controls, so they keep their size in every density.',
)}
${section(
  'Best practices',
  doDont('Use one or two words that say the status: "Paid", "Failed", "3 new".', 'Make a badge clickable. For actions, use a <a href="../button/">button</a>.'),
)}
${referenceSections(tag)}
`;
