import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-modal';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="document.getElementById('delete-project').show()">Delete project</baroni-button>
<baroni-modal id="delete-project" heading="Delete project?" size="sm">
  <p style="margin:0">This removes the project and its files. You can't undo this.</p>
  <baroni-button slot="footer" variant="secondary" type="button" onclick="this.closest('baroni-modal').hide()">Cancel</baroni-button>
  <baroni-button slot="footer" type="button" onclick="this.closest('baroni-modal').hide()">Delete</baroni-button>
</baroni-modal>`,
  }),
  'Set <code>heading</code>, put the content in the default slot and the actions in the <code>footer</code> slot, with the primary action last. Open it with <code>show()</code> or the <code>open</code> attribute. Escape, the close button and a click on the backdrop close it.',
)}
${section(
  'Sizes',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="document.getElementById('size-sm').show()">sm</baroni-button>
<baroni-modal id="size-sm" heading="Small" size="sm"><p style="margin:0">Maximum width 25em.</p></baroni-modal>
<baroni-button variant="secondary" type="button" onclick="document.getElementById('size-md').show()">md</baroni-button>
<baroni-modal id="size-md" heading="Medium"><p style="margin:0">Maximum width 35em (default).</p></baroni-modal>
<baroni-button variant="secondary" type="button" onclick="document.getElementById('size-lg').show()">lg</baroni-button>
<baroni-modal id="size-lg" heading="Large" size="lg"><p style="margin:0">Maximum width 45em.</p></baroni-modal>`,
  }),
  'On small screens the dialog always fits, with a margin. Long content scrolls inside the body while the header and footer stay in place.',
)}
${section(
  'Forms',
  example({
    html: `
<baroni-button type="button" onclick="document.getElementById('invite').show()">Invite people</baroni-button>
<baroni-modal id="invite" heading="Invite people" static-backdrop>
  <baroni-text-field label="Email" type="email" autofocus></baroni-text-field>
  <baroni-button slot="footer" variant="secondary" type="button" onclick="this.closest('baroni-modal').hide()">Cancel</baroni-button>
  <baroni-button slot="footer" type="button" onclick="this.closest('baroni-modal').hide()">Send invite</baroni-button>
</baroni-modal>`,
  }),
  'Use <code>static-backdrop</code> when a stray click would lose input, and <code>autofocus</code> on the first field. To ask before discarding changes, listen to <code>baroni-request-close</code> and call <code>preventDefault()</code>; <code>event.detail.source</code> says what asked to close it.',
)}
${section(
  'Best practices',
  doDont(
    'Use a modal for a decision or a short task that must be finished before going on. Name the primary action with a verb, like "Delete".',
    'Use a modal for information the user can ignore, or open one modal from another. Use an alert or a popover instead.',
  ),
)}
${referenceSections(tag)}
`;
