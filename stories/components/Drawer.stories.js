import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-drawer/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import '../../packages/components/src/atoms/baroni-checkbox/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A modal panel that slides in from an edge of the screen: filters, details, navigation on small screens.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center;padding-block:var(--baroni-space-lg)">${content}</div>`;
const opener = (label, variant = 'secondary') =>
  html`<baroni-button variant=${variant} type="button" @click=${(e) => e.currentTarget.nextElementSibling.show()}>${label}</baroni-button>`;
const closeFrom = (e) => e.currentTarget.closest('baroni-drawer').hide();
const filters = (attrs = {}) => html`<baroni-drawer data-d=${attrs.id ?? 'filters'} heading="Filters" placement=${attrs.placement ?? 'end'} size=${attrs.size ?? 'md'}>
  <div style="display:grid;gap:var(--baroni-space-sm)">
    <baroni-checkbox label="In stock"></baroni-checkbox>
    <baroni-checkbox label="Free shipping"></baroni-checkbox>
    <baroni-checkbox label="On sale"></baroni-checkbox>
  </div>
  <baroni-button slot="footer" variant="secondary" type="button" @click=${closeFrom}>Reset</baroni-button>
  <baroni-button slot="footer" type="button" @click=${closeFrom}>Apply</baroni-button>
</baroni-drawer>`;

export default { title: 'Components/Drawer', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { placement: 'end', size: 'md', hideClose: false, staticBackdrop: false },
  argTypes: { placement: { control: 'inline-radio', options: ['end', 'start', 'bottom'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Drawer',
      intro,
      row(html`${opener('Open drawer', 'primary')}<baroni-drawer heading="Filters" placement=${a.placement} size=${a.size} ?hide-close=${a.hideClose} ?static-backdrop=${a.staticBackdrop}>
        <p style="margin:0">Drawer content.</p>
        <baroni-button slot="footer" type="button" @click=${closeFrom}>Done</baroni-button>
      </baroni-drawer>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Drawer overview',
      intro,
      html`
        ${section(
          'Placement',
          html`${code('end')} (default) and ${code('start')} follow the writing direction; ${code('bottom')} is a sheet for small screens.`,
          row(html`${opener('Filters')}${filters()} ${opener('Menu')}${filters({ id: 'start', placement: 'start' })} ${opener('Share')}<baroni-drawer data-d="bottom" heading="Share" placement="bottom" size="sm">
              <p style="margin:0">Copy the link or send it to people.</p>
              <baroni-button slot="footer" type="button" @click=${closeFrom}>Copy link</baroni-button>
            </baroni-drawer>`),
        )}
        ${section(
          'Sizes',
          html`${code('sm')}, ${code('md')} and ${code('lg')} set the width of side drawers (20, 25, 35em) and the maximum height of sheets.`,
          row(['sm', 'lg'].map((s) => html`${opener(`Size ${s}`)}${filters({ id: `size-${s}`, size: s })}`)),
        )}
        ${section(
          'Right to left',
          html`In right-to-left pages ${code('end')} is on the left.`,
          html`<div dir="rtl">${row(html`${opener('Filters (RTL)')}${filters({ id: 'rtl' })}`)}</div>`,
        )}
      `,
      'Components',
    ),
};
