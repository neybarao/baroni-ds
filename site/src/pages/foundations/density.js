import { section, table, code, example, codeBlock } from '../../lib/html.js';
import { group, px } from '../../lib/data.js';

export const description = 'Three densities change how much space controls take. Every value stays on the base-4 grid.';

const pane = (d) => `<div class="density-pane" data-density="${d}">
    <strong>${d}</strong>
    <baroni-text-field label="Name" placeholder="Ada Lovelace"></baroni-text-field>
    <baroni-checkbox label="Remember me" checked></baroni-checkbox>
    <baroni-button type="button">Continue</baroni-button>
  </div>`;

export const body = () => `
${section(
  'Compare',
  example({
    layout: 'free',
    html: `<div class="density-compare">\n  ${['compact', 'default', 'comfortable'].map(pane).join('\n  ')}\n</div>`,
    code: `<section data-density="compact">...</section>
<section data-density="default">...</section>
<section data-density="comfortable">...</section>`,
  }),
  'Use <strong>compact</strong> for data-heavy screens, <strong>default</strong> for most apps and <strong>comfortable</strong> for touch-first or spacious layouts.',
)}
${section(
  'How it works',
  `<p>Density does not multiply sizes by a factor. Each mode swaps a control's height, padding and gap to another step of the base-4 scale, so a medium control is 32, 40 or 48px, never 37.5px.</p>
${table(
  ['Token', 'Compact', 'Default', 'Comfortable'],
  group('control').map((t) => [code(t.cssVar), px(t, 'compact'), px(t, 'default'), px(t, 'comfortable')]),
)}
${codeBlock(`<html data-density="compact">`)}
<p>In Figma the same values are variable modes of the <strong>Density</strong> collection.</p>`,
)}
`;
