import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-drawer';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="document.getElementById('filters').show()">Filters</baroni-button>
<baroni-drawer id="filters" heading="Filters">
  <div style="display:grid;gap:var(--baroni-space-sm)">
    <baroni-checkbox label="In stock"></baroni-checkbox>
    <baroni-checkbox label="Free shipping"></baroni-checkbox>
  </div>
  <baroni-button slot="footer" variant="secondary" type="button" onclick="this.closest('baroni-drawer').hide()">Reset</baroni-button>
  <baroni-button slot="footer" type="button" onclick="this.closest('baroni-drawer').hide()">Apply</baroni-button>
</baroni-drawer>`,
  }),
  'A drawer works like <a href="../modal/">modal</a>: same slots, events and methods, the page behind is inert and focus returns to the opener. It slides in from an edge and takes the full height.',
)}
${section(
  'Placement',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="document.getElementById('menu').show()">start</baroni-button>
<baroni-drawer id="menu" heading="Menu" placement="start" size="sm"><p style="margin:0">Navigation on small screens.</p></baroni-drawer>
<baroni-button variant="secondary" type="button" onclick="document.getElementById('share').show()">bottom</baroni-button>
<baroni-drawer id="share" heading="Share" placement="bottom" size="sm"><p style="margin:0">Copy the link or send it to people.</p></baroni-drawer>`,
  }),
  '<code>end</code> (default) and <code>start</code> follow the writing direction, so they swap sides in right-to-left pages. <code>bottom</code> is a sheet with rounded top corners, handy on phones.',
)}
${section(
  'Best practices',
  doDont(
    'Use a drawer for secondary tasks that keep the page context: filters, details of a list item, settings, navigation on small screens.',
    'Put long multi-step flows in a drawer, or use one for content people need to see while they work on the page (use a layout column).',
  ),
)}
${referenceSections(tag)}
`;
