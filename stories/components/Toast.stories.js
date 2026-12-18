import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-toast/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A short, temporary message about something that just happened. Shown here outside a region, with duration="0" so they stay on screen.';
const stack = (content) => html`<div style="display:grid;gap:var(--baroni-toast-stack-gap);inline-size:min(24em,100%);padding-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Toast', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { variant: 'success', heading: '', message: 'Changes saved', action: false },
  argTypes: { variant: { control: 'select', options: ['neutral', 'info', 'success', 'warning', 'danger'] } },
  render: (a) =>
    page(
      'Toast',
      intro,
      stack(html`<baroni-toast variant=${a.variant} heading=${a.heading} duration="0">${a.message}${a.action
        ? html`<baroni-button slot="action" variant="secondary" size="sm" type="button">Undo</baroni-button>`
        : ''}</baroni-toast>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Toast overview',
      intro,
      html`
        ${section(
          'Variants',
          html`${code('neutral')} (default), ${code('info')}, ${code('success')}, ${code('warning')} and ${code('danger')} change the icon. The surface stays the same so toasts read on any page.`,
          stack(html`
            <baroni-toast data-variant="neutral" duration="0">Link copied</baroni-toast>
            <baroni-toast data-variant="info" variant="info" duration="0">A new version is available</baroni-toast>
            <baroni-toast data-variant="success" variant="success" duration="0">Changes saved</baroni-toast>
            <baroni-toast data-variant="warning" variant="warning" duration="0">You are offline. Changes will sync later.</baroni-toast>
            <baroni-toast data-variant="danger" variant="danger" duration="0">Could not upload the file</baroni-toast>
          `),
        )}
        ${section(
          'Heading and action',
          html`Use ${code('heading')} for a short title and the ${code('action')} slot for one quick action, like Undo. Toasts with an action stay until closed.`,
          stack(html`
            <baroni-toast data-action heading="Message archived" duration="0">You can find it in Archive.<baroni-button slot="action" variant="secondary" size="sm" type="button">Undo</baroni-button></baroni-toast>
          `),
        )}
        ${section(
          'Auto close',
          html`By default a toast closes after ${code('duration')} = 5000 ms. The timer pauses while the pointer is over it or focus is inside.`,
          stack(html`<baroni-toast data-timed duration="1500">Closes after 1.5 seconds</baroni-toast>`),
        )}
      `,
      'Components',
    ),
};
