import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-card';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `
<baroni-card heading="Baroni DS" style="max-inline-size:20rem">
  <p style="margin:0">Web components and tokens for every product.</p>
  <baroni-button slot="footer" variant="secondary" size="sm" type="button">Open</baroni-button>
</baroni-card>`,
  }),
  'Set <code>heading</code>, put the content in the default slot and actions in the <code>footer</code> slot. Use <code>heading-level</code> to fit the page outline (default 3).',
)}
${section(
  'Variants',
  example({
    html: `
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(12rem,1fr));gap:var(--baroni-space-md);inline-size:100%">
  <baroni-card heading="Outlined"><p style="margin:0">Border on the page surface.</p></baroni-card>
  <baroni-card variant="elevated" heading="Elevated"><p style="margin:0">Raised with a shadow.</p></baroni-card>
  <baroni-card variant="filled" heading="Filled"><p style="margin:0">Sunken surface.</p></baroni-card>
</div>`,
  }),
  'Use one variant per group of cards. <code>padding</code> can be <code>none</code>, <code>sm</code>, <code>md</code> (default) or <code>lg</code>.',
)}
${section(
  'Link',
  example({
    html: `
<baroni-card variant="elevated" heading="Components" href="#" style="max-inline-size:20rem">
  <p style="margin:0">Buttons, forms, overlays and more.</p>
</baroni-card>`,
  }),
  'With <code>href</code> the whole card is clickable. The heading is the link text, and buttons in the footer keep working on their own.',
)}
${section(
  'Best practices',
  doDont(
    'Keep a card about one subject, with a short heading and at most two actions.',
    'Put a link and many buttons inside a linked card, or nest cards inside cards.',
  ),
)}
${referenceSections(tag)}
`;
