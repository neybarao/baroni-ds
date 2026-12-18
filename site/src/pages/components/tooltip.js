import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-tooltip';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `
<baroni-tooltip content="Edit">
  <baroni-button variant="ghost" icon-only icon-start="edit" label="Edit" type="button"></baroni-button>
</baroni-tooltip>
<baroni-tooltip content="Share">
  <baroni-button variant="ghost" icon-only icon-start="share" label="Share" type="button"></baroni-button>
</baroni-tooltip>`,
  }),
  'Wrap one focusable element. The tooltip opens on keyboard focus at once and on hover after a short delay, and Escape closes it.',
)}
${section(
  'Placement',
  example({
    html: `
<baroni-tooltip content="Above" placement="top"><baroni-button variant="secondary" type="button">Top</baroni-button></baroni-tooltip>
<baroni-tooltip content="Below" placement="bottom"><baroni-button variant="secondary" type="button">Bottom</baroni-button></baroni-tooltip>
<baroni-tooltip content="Before" placement="start"><baroni-button variant="secondary" type="button">Start</baroni-button></baroni-tooltip>
<baroni-tooltip content="After" placement="end"><baroni-button variant="secondary" type="button">End</baroni-button></baroni-tooltip>`,
  }),
  'When there is no room on the chosen side, the tooltip flips to the opposite one. <code>start</code> and <code>end</code> follow the text direction.',
)}
${section(
  'Rich text',
  example({
    html: `
<baroni-tooltip placement="bottom">
  <button type="button">Public</button>
  <span slot="content">Visible to <strong>everyone</strong> in the workspace</span>
</baroni-tooltip>`,
  }),
  'Use the <code>content</code> slot for formatted text. Never put links or buttons in a tooltip.',
)}
${section(
  'How it works',
  `<p>The bubble is a <code>popover</code> in the browser's top layer, so it is never cut off by a parent with <code>overflow: hidden</code>, and it is placed with CSS anchor positioning. The text lives in the light DOM and is linked to the trigger as its description, also when the trigger is a <code>baroni-button</code>.</p>`,
)}
${section(
  'Best practices',
  doDont('Use a tooltip to name icon-only buttons for sighted users or to add a short hint.', 'Put essential information, links or buttons in a tooltip. Touch screens have no hover.'),
)}
${referenceSections(tag)}
`;
