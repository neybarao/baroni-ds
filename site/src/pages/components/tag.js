import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-tag';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Variants and sizes',
  example({
    html: `
<baroni-tag>Design</baroni-tag>
<baroni-tag variant="brand">Research</baroni-tag>
<baroni-tag size="sm">Small</baroni-tag>
<baroni-tag icon="calendar">This week</baroni-tag>`,
  }),
  'Use <code>neutral</code> for keywords and categories, <code>brand</code> for active filters or values the person chose. Heights follow the control sizes, so tags line up with buttons and fields.',
)}
${section(
  'Removable',
  example({
    html: `
<ul role="list" aria-label="Active filters" style="display: flex; gap: 0.5rem; list-style: none; padding: 0">
  <li><baroni-tag variant="brand" removable>Status: open</baroni-tag></li>
  <li><baroni-tag variant="brand" removable>Owner: me</baroni-tag></li>
</ul>
<script type="module">
  document.querySelector('[aria-label="Active filters"]').addEventListener('baroni-remove', (e) => {
    e.target.closest('li').remove();
  });
</script>`,
  }),
  'The remove button fires <code>baroni-remove</code>; the tag does not remove itself, because your app owns the list. After removing, move focus to the next tag, the previous one, or the related input.',
)}
${section(
  'Best practices',
  doDont(
    'Keep tag text to a word or two, and group tags in a list so the count is announced.',
    'Use tags as buttons or links; use a button, or a segmented control for a choice.',
  ),
)}
${referenceSections(tag)}
`;
