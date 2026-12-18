import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-popover';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `
<baroni-popover label="Filters">
  <baroni-button slot="trigger" variant="secondary" icon-start="filter" type="button">Filters</baroni-button>
  <div style="display:grid;gap:var(--baroni-space-sm)">
    <baroni-checkbox label="Only open issues" checked></baroni-checkbox>
    <baroni-checkbox label="Assigned to me"></baroni-checkbox>
  </div>
</baroni-popover>`,
  }),
  'Put one button in the <code>trigger</code> slot and the content in the default slot. Set <code>label</code> so screen readers can name the panel.',
)}
${section(
  'Placement',
  example({
    html: `
<baroni-popover label="Start" placement="bottom-start">
  <baroni-button slot="trigger" variant="secondary" type="button">bottom-start</baroni-button>
  <p style="margin:0">Aligned with the start edge.</p>
</baroni-popover>
<baroni-popover label="Center" placement="bottom">
  <baroni-button slot="trigger" variant="secondary" type="button">bottom</baroni-button>
  <p style="margin:0">Centered under the trigger.</p>
</baroni-popover>
<baroni-popover label="End" placement="bottom-end">
  <baroni-button slot="trigger" variant="secondary" type="button">bottom-end</baroni-button>
  <p style="margin:0">Aligned with the end edge.</p>
</baroni-popover>`,
  }),
  'Also <code>top-start</code>, <code>top</code> and <code>top-end</code>. The panel flips when there is no room, and <code>start</code> and <code>end</code> follow the text direction.',
)}
${section(
  'Focus',
  example({
    html: `
<baroni-popover label="Invite people">
  <baroni-button slot="trigger" type="button">Invite</baroni-button>
  <baroni-text-field label="Email" type="email" autofocus></baroni-text-field>
</baroni-popover>`,
  }),
  'On open, focus moves to the element with <code>autofocus</code>, or to the panel. Escape and a click outside close it, and focus returns to the trigger.',
)}
${section(
  'Best practices',
  doDont('Use a popover for extra controls or details tied to one button.', 'Use a popover for a task that must be finished before going on. Use a modal instead.'),
)}
${referenceSections(tag)}
`;
