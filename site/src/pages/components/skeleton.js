import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-skeleton';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Shapes',
  example({
    html: `
<baroni-skeleton lines="3"></baroni-skeleton>
<baroni-skeleton shape="rect" style="block-size: 8rem"></baroni-skeleton>
<baroni-skeleton shape="circle"></baroni-skeleton>`,
    stack: true,
  }),
  'Text lines follow the surrounding font size, so a skeleton inside a heading is as tall as the heading. Size rectangles and circles in CSS to match the content they stand for.',
)}
${section(
  'Loading a region',
  example({
    html: `
<div aria-busy="true" style="display: flex; gap: 1rem; align-items: center">
  <span class="sr-only" role="status">Loading profile</span>
  <baroni-skeleton shape="circle"></baroni-skeleton>
  <div style="flex: 1"><baroni-skeleton lines="2"></baroni-skeleton></div>
</div>`,
  }),
  'Skeletons are hidden from assistive technology. Put <code>aria-busy="true"</code> on the region that loads, give a status message, and remove both when the content arrives.',
)}
${section(
  'Best practices',
  doDont(
    'Match the layout of the real content, so nothing jumps when it loads.',
    'Use skeletons for content that appears in under a second, or for actions; a spinner or a progress bar fits those better.',
  ),
)}
${referenceSections(tag)}
`;
