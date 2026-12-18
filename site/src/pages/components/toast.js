import { section, example, doDont, codeBlock } from '../../lib/html.js';
import { specMeta, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-toast';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', codeBlock("import { toast } from '@neybarao/baroni-components/toast-region';", 'js'), 'Importing <code>toast-region</code> also registers <code>&lt;baroni-toast&gt;</code>.')}
${section(
  'Show a toast',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="toast('Changes saved', { variant: 'success' })">Save</baroni-button>
<baroni-button variant="secondary" type="button" onclick="toast('Could not upload the file', { variant: 'danger', heading: 'Upload failed' })">Upload</baroni-button>`,
  }),
  'Call <code>toast(message, options)</code> from <code>@neybarao/baroni-components/toast-region</code>. It creates a <code>&lt;baroni-toast-region&gt;</code> at the end of the page when there is none, and returns the toast element.',
)}
${section(
  'Variants',
  example({
    html: `
<div style="display:grid;gap:var(--baroni-toast-stack-gap);inline-size:min(24em,100%)">
  <baroni-toast duration="0">Link copied</baroni-toast>
  <baroni-toast variant="info" duration="0">A new version is available</baroni-toast>
  <baroni-toast variant="success" duration="0">Changes saved</baroni-toast>
  <baroni-toast variant="warning" duration="0">You are offline. Changes will sync later.</baroni-toast>
  <baroni-toast variant="danger" duration="0">Could not upload the file</baroni-toast>
</div>`,
  }),
  'The variant changes the icon, and <code>danger</code> toasts are announced at once. Shown here outside a region with <code>duration="0"</code> so they stay on the page.',
)}
${section(
  'Heading and action',
  example({
    html: `
<baroni-button variant="secondary" type="button" onclick="toast('You can find it in Archive.', { heading: 'Message archived', action: { label: 'Undo', onClick: () => toast('Message restored') } })">Archive</baroni-button>`,
  }),
  'Offer at most one quick action, such as Undo. A toast with an action stays until it is closed, so keyboard and screen reader users can reach it. The same action must also be available somewhere else.',
)}
${section(
  'Timing',
  '<p>A toast closes after <code>duration</code> milliseconds (5000 by default). The timer pauses while the pointer is over the toast or focus is inside it. Use <code>duration: 0</code> for messages the user must close.</p>',
)}
${section(
  'Placement',
  example({
    html: `<baroni-toast-region placement="top"></baroni-toast-region>`,
  }),
  'Put one <code>&lt;baroni-toast-region&gt;</code> in your app to choose where toasts appear: <code>bottom-end</code> (default), <code>bottom</code>, <code>bottom-start</code>, <code>top-end</code>, <code>top</code> or <code>top-start</code>. New toasts go nearest to the screen edge.',
)}
${section(
  'Best practices',
  doDont(
    'Use a toast to confirm something the user just did, in a few words: "Changes saved".',
    'Use a toast for errors that block the user or for information they must act on. Use an alert in the page or a modal instead.',
  ),
)}
${referenceSections([tag, 'baroni-toast-region'])}
`;
