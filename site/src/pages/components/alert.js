import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-alert';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Variants',
  example({
    layout: 'stack',
    html: `
<baroni-alert variant="neutral" heading="Scheduled maintenance">The dashboard will be read-only on Sunday from 2:00 to 3:00.</baroni-alert>
<baroni-alert variant="info" heading="New version available">Reload the page to get the latest features.</baroni-alert>
<baroni-alert variant="success" heading="Payment received">We sent the receipt to your email.</baroni-alert>
<baroni-alert variant="warning" heading="Trial ends in 3 days">Add a payment method to keep your projects.</baroni-alert>
<baroni-alert variant="danger" heading="Payment failed">Your card was declined. Try another card.</baroni-alert>`,
  }),
  'Each variant sets the colors and the icon. The heading and the message must say what happened on their own.',
)}
${section(
  'Message only',
  example({ layout: 'stack', html: `<baroni-alert variant="success">Changes saved.</baroni-alert>` }),
)}
${section(
  'Actions',
  example({
    layout: 'stack',
    html: `
<baroni-alert variant="warning" heading="Trial ends in 3 days">
  Add a payment method to keep your projects.
  <baroni-button slot="actions" size="sm" variant="secondary" type="button">Add payment method</baroni-button>
</baroni-alert>`,
  }),
  'Put buttons or links in the <code>actions</code> slot. Keep it to one or two.',
)}
${section(
  'Dismissible',
  example({ layout: 'stack', html: `<baroni-alert dismissible heading="Tip">You can drag cards between columns.</baroni-alert>` }),
  'Closing fires <code>baroni-close</code>, which you can cancel, and then hides the alert. Translate the button name with <code>close-label</code>.',
)}
${section(
  'Announcing alerts',
  `<p>An alert that is on the page when it loads is read in order, like any text. When you add an alert later, set <code>live</code> so screen readers announce it: <code>polite</code> for news that can wait, <code>assertive</code> for urgent problems such as a failed save.</p>`,
)}
${section(
  'Best practices',
  doDont('Say what happened and what to do next.', 'Use an alert for a message that goes away by itself. Use a toast instead.'),
)}
${referenceSections(tag)}
`;
