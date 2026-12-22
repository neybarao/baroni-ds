import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-pagination';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Links',
  example({ html: `<baroni-pagination page="4" total-pages="12" href-template="?page={page}"></baroni-pagination>` }),
  'With <code>href-template</code> every page is a real link, so people can open pages in a new tab and share them. Prefer links whenever the page number is in the URL.',
)}
${section(
  'Buttons',
  example({ html: `<baroni-pagination page="1" total-pages="5"></baroni-pagination>` }),
  'Without <code>href-template</code> the items are buttons. Listen to <code>baroni-change</code> (its <code>detail.page</code> is the new page), load the content, then move focus to it or announce it.',
)}
${section(
  'Compact',
  example({ html: `<baroni-pagination page="3" total-pages="10" compact></baroni-pagination>` }),
  'For narrow screens: previous, "Page 3 of 10" and next.',
)}
${section(
  'Best practices',
  doDont(
    'Translate <code>previous-label</code>, <code>next-label</code>, <code>page-label</code> and <code>summary-label</code>, and name the landmark with <code>label</code> when a page has more than one.',
    'Use pagination for a short list that fits on one page, or for steps of a form (use a stepper or buttons).',
  ),
)}
${referenceSections(tag)}
`;
