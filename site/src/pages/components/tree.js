import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-tree';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

const files = (attrs = '') => `
<baroni-tree label="Project files"${attrs}>
  <baroni-tree-item label="src" icon="folder" expanded>
    <baroni-tree-item label="components" icon="folder">
      <baroni-tree-item label="button.ts" icon="document"></baroni-tree-item>
      <baroni-tree-item label="card.ts" icon="document"></baroni-tree-item>
    </baroni-tree-item>
    <baroni-tree-item label="index.ts" icon="document"></baroni-tree-item>
  </baroni-tree-item>
  <baroni-tree-item label="docs" icon="folder">
    <baroni-tree-item label="guide.md" icon="document"></baroni-tree-item>
  </baroni-tree-item>
  <baroni-tree-item label="README.md" icon="document"></baroni-tree-item>
</baroni-tree>`;

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>tree</code> also registers <code>&lt;baroni-tree-item&gt;</code>.')}
${section(
  'Default',
  example({ html: files() }),
  'Nest <code>baroni-tree-item</code> elements inside each other. Items with children show a chevron; add <code>expanded</code> to open them at first. The tree is one tab stop: Up and Down move, Right opens an item or goes to its first child, Left closes it or goes to its parent, Home and End jump to the ends, <code>*</code> opens all siblings and typing a letter jumps to the next item that starts with it. Enter or a click opens and closes parents and fires <code>baroni-activate</code>.',
)}
${section(
  'Single selection',
  example({ html: files(' selection="single" value="index.ts"') }),
  'With <code>selection="single"</code>, Enter, Space or a click also select the item, which gets <code>aria-selected="true"</code>. <code>value</code> holds the selected item\'s <code>value</code> (or its label) and <code>baroni-selection-change</code> reports changes. Clicking the chevron only opens or closes.',
)}
${section(
  'Reacting to clicks',
  example({
    html: `<baroni-tree id="pick" label="Categories">
  <baroni-tree-item label="Shoes" value="shoes"></baroni-tree-item>
  <baroni-tree-item label="Clothes" value="clothes" expanded>
    <baroni-tree-item label="Jackets" value="jackets"></baroni-tree-item>
    <baroni-tree-item label="Shirts" value="shirts"></baroni-tree-item>
  </baroni-tree-item>
</baroni-tree>
<p id="picked">Pick a category.</p>
<script>
  document.getElementById('pick').addEventListener('baroni-activate', (e) => {
    document.getElementById('picked').textContent = 'You picked ' + e.detail.value + '.';
  });
</script>`,
  }),
  'Listen to <code>baroni-activate</code> to open a file or show a category. <code>detail.item</code> is the element and <code>detail.value</code> its value.',
)}
${section(
  'Best practices',
  doDont(
    'Use a tree for real hierarchies people explore, such as files or nested categories. Keep labels short and give every item a <code>label</code>, which is also its accessible name.',
    'Use it for site navigation (use the side navigation) or for a flat list. Put buttons or links inside rows: the whole row is one item, so offer actions in a menu or toolbar outside the tree.',
  ),
)}
${referenceSections([tag, 'baroni-tree-item'])}
`;
