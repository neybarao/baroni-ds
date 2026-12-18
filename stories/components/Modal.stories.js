import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-modal/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import '../../packages/components/src/atoms/baroni-text-field/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A dialog that blocks the page until the user finishes or dismisses it. Focus stays inside; Escape and the backdrop close it.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center;padding-block:var(--baroni-space-lg)">${content}</div>`;
const opener = (label, variant = 'secondary') =>
  html`<baroni-button variant=${variant} type="button" @click=${(e) => e.currentTarget.nextElementSibling.show()}>${label}</baroni-button>`;
const closeFrom = (e) => e.currentTarget.closest('baroni-modal').hide();
const confirm = (attrs = {}) => html`<baroni-modal data-confirm heading="Delete project?" size=${attrs.size ?? 'sm'}>
  <p style="margin:0">This removes the project and its files. You can't undo this.</p>
  <baroni-button slot="footer" variant="secondary" type="button" @click=${closeFrom}>Cancel</baroni-button>
  <baroni-button slot="footer" type="button" @click=${closeFrom}>Delete</baroni-button>
</baroni-modal>`;
const paragraphs = Array.from({ length: 12 }, (_, i) => html`<p>Section ${i + 1}. These terms describe how the service handles your data, your files and your account. Read them before you accept.</p>`);

export default { title: 'Components/Modal', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { heading: 'Delete project?', size: 'sm', hideClose: false, staticBackdrop: false },
  argTypes: { size: { control: 'select', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Modal',
      intro,
      row(html`${opener('Open modal', 'primary')}<baroni-modal heading=${a.heading} size=${a.size} ?hide-close=${a.hideClose} ?static-backdrop=${a.staticBackdrop}>
        <p style="margin:0">This removes the project and its files. You can't undo this.</p>
        <baroni-button slot="footer" variant="secondary" type="button" @click=${closeFrom}>Cancel</baroni-button>
        <baroni-button slot="footer" type="button" @click=${closeFrom}>Delete</baroni-button>
      </baroni-modal>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Modal overview',
      intro,
      html`
        ${section(
          'Default',
          html`Set ${code('heading')}, put the content in the default slot and the actions in the ${code('footer')} slot, primary action last. Open it with ${code('show()')} or the ${code('open')} attribute.`,
          row(html`${opener('Delete project')}${confirm()}`),
        )}
        ${section(
          'Sizes',
          html`${code('sm')}, ${code('md')} (default) and ${code('lg')} set the maximum width. On small screens the dialog always fits, with a margin.`,
          row(['sm', 'md', 'lg'].map((s) => html`${opener(`Size ${s}`)}<baroni-modal data-size=${s} size=${s} heading="Size ${s}">
            <p style="margin:0">A ${s} dialog.</p>
            <baroni-button slot="footer" type="button" @click=${closeFrom}>Done</baroni-button>
          </baroni-modal>`)),
        )}
        ${section(
          'Forms',
          html`Use ${code('static-backdrop')} when a stray click would lose input, and ${code('autofocus')} on the first field. Listen to the cancelable ${code('baroni-request-close')} to ask before discarding changes.`,
          row(html`${opener('Invite people')}<baroni-modal data-form heading="Invite people" static-backdrop>
            <form id="invite" style="display:grid;gap:var(--baroni-space-sm)" @submit=${(e) => { e.preventDefault(); closeFrom(e); }}>
              <baroni-text-field label="Email" type="email" autofocus></baroni-text-field>
            </form>
            <baroni-button slot="footer" variant="secondary" type="button" @click=${closeFrom}>Cancel</baroni-button>
            <baroni-button slot="footer" type="button" @click=${(e) => e.currentTarget.closest('baroni-modal').querySelector('form').requestSubmit()}>Send invite</baroni-button>
          </baroni-modal>`),
        )}
        ${section(
          'Long content',
          'The body scrolls; the header and footer stay in place.',
          row(html`${opener('Read terms')}<baroni-modal data-long heading="Terms of service" size="lg">
            ${paragraphs}
            <baroni-button slot="footer" type="button" @click=${closeFrom}>Accept</baroni-button>
          </baroni-modal>`),
        )}
        ${section(
          'Without a heading',
          html`Set ${code('label')} so screen readers can name the dialog. ${code('hide-close')} removes the close button; Escape still works.`,
          row(html`${opener('Show message')}<baroni-modal data-label label="Saved" hide-close size="sm">
            <p style="margin:0">Your changes were saved.</p>
            <baroni-button slot="footer" type="button" @click=${closeFrom}>OK</baroni-button>
          </baroni-modal>`),
        )}
      `,
      'Components',
    ),
};
