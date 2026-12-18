import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-toast-region/index.ts';
import { toast } from '../../packages/components/src/organisms/baroni-toast-region/index.ts';
import '../../packages/components/src/organisms/baroni-modal/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Stacks toasts in a corner of the screen, above everything else, and announces them to screen readers. toast() creates one when the page has none.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-sm);align-items:center;padding-block:var(--baroni-space-lg)">${content}</div>`;
const region = () => document.querySelector('baroni-toast-region[data-demo]');

export default { title: 'Components/Toast region', parameters: { layout: 'fullscreen' } };

export const Overview = {
  args: { placement: 'bottom-end' },
  argTypes: { placement: { control: 'select', options: ['bottom-end', 'bottom', 'bottom-start', 'top-end', 'top', 'top-start'] } },
  render: (a) =>
    page(
      'Toast region',
      intro,
      html`
        <baroni-toast-region data-demo placement=${a.placement}></baroni-toast-region>
        ${section(
          'Show a toast',
          html`Call ${code("toast('Changes saved', { variant: 'success' })")}. Options: ${code('heading')}, ${code('variant')}, ${code('duration')}, ${code('icon')}, ${code('action')}.`,
          row(html`
            <baroni-button variant="secondary" type="button" @click=${() => toast('Changes saved', { variant: 'success', region: region() })}>Saved</baroni-button>
            <baroni-button variant="secondary" type="button" @click=${() => toast('Could not upload the file', { variant: 'danger', heading: 'Upload failed', region: region() })}>Error</baroni-button>
            <baroni-button variant="secondary" type="button" @click=${() => toast('You can find it in Archive.', { heading: 'Message archived', action: { label: 'Undo' }, region: region() })}>With action</baroni-button>
            <baroni-button variant="secondary" type="button" @click=${() => toast('Stays until closed', { duration: 0, region: region() })}>Persistent</baroni-button>
          `),
        )}
        ${section(
          'Over a modal',
          'When a modal opens, the region moves back on top, so toasts appear above the dialog.',
          row(html`<baroni-button variant="secondary" type="button" @click=${(e) => e.currentTarget.nextElementSibling.show()}>Open modal</baroni-button>
            <baroni-modal heading="Edit profile" size="sm">
              <p style="margin:0">Save to see a toast above this dialog.</p>
              <baroni-button slot="footer" type="button" @click=${() => toast('Profile saved', { variant: 'success', region: region() })}>Save</baroni-button>
            </baroni-modal>`),
        )}
      `,
      'Components',
    ),
};
