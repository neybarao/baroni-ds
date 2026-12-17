import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const VARIANTS = ['primary', 'secondary', 'tertiary', 'ghost', 'link'];
const SIZES = ['sm', 'md', 'lg'];
const intro = 'Triggers an action, or navigates when href is set. Five variants, three sizes, and every state from tokens.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-md);align-items:center">${content}</div>`;

export default { title: 'Components/Button', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { text: 'Save changes', variant: 'primary', size: 'md', disabled: false, loading: false, iconStart: '', iconEnd: '', iconOnly: false, label: '', fullWidth: false, href: '' },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
  },
  render: (a) =>
    page(
      'Button',
      intro,
      html`<div class="bf-card" style="display:grid;place-items:center;min-block-size:10rem">
          <baroni-button
            variant=${a.variant}
            size=${a.size}
            ?disabled=${a.disabled}
            ?loading=${a.loading}
            icon-start=${a.iconStart}
            icon-end=${a.iconEnd}
            ?icon-only=${a.iconOnly}
            label=${a.label}
            ?full-width=${a.fullWidth}
            href=${a.href || undefined}
            >${a.text}</baroni-button
          >
        </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Button overview',
      intro,
      html`
        ${section(
          'Variants',
          'Primary for the main action of a view (use one). Secondary for other actions. Tertiary for softer emphasis. Ghost inside toolbars and dense layouts. Link for actions inside text.',
          row(VARIANTS.map((v) => html`<baroni-button variant=${v} type="button">${v[0].toUpperCase() + v.slice(1)}</baroni-button>`)),
        )}
        ${section(
          'States',
          html`Hover and pressed come from tokens. Focus shows the focus ring (keyboard only). ${code('disabled')} removes the button from the tab order. ${code('loading')} keeps focus, ignores clicks and announces "Loading".`,
          html`<table class="bf-table" data-states>
            <thead><tr><th>Variant</th><th>Default</th><th>Disabled</th><th>Loading</th></tr></thead>
            <tbody>
              ${VARIANTS.map(
                (v) => html`<tr>
                  <td>${v}</td>
                  <td><baroni-button variant=${v} type="button">Button</baroni-button></td>
                  <td><baroni-button variant=${v} type="button" disabled>Button</baroni-button></td>
                  <td><baroni-button variant=${v} type="button" loading>Button</baroni-button></td>
                </tr>`,
              )}
            </tbody>
          </table>`,
        )}
        ${section(
          'Sizes',
          'Heights follow the density mode in the toolbar (default: 32, 40 and 48px).',
          row(SIZES.map((s) => html`<baroni-button size=${s} type="button" icon-start="add">Size ${s}</baroni-button>`)),
        )}
        ${section(
          'With icons',
          html`${code('icon-start')} and ${code('icon-end')} take icon names. The ${code('start')} and ${code('end')} slots accept any content. Icon-only buttons need a ${code('label')}.`,
          row([
            html`<baroni-button type="button" icon-start="upload">Upload</baroni-button>`,
            html`<baroni-button type="button" variant="secondary" icon-end="chevron-down">Options</baroni-button>`,
            html`<baroni-button type="button" variant="ghost" icon-only icon-start="settings" label="Settings"></baroni-button>`,
            html`<baroni-button type="button" variant="secondary" icon-only icon-start="delete" label="Delete" size="sm"></baroni-button>`,
            html`<baroni-button type="button" variant="link" icon-end="arrow-right">Learn more</baroni-button>`,
          ]),
        )}
        ${section(
          'Links and forms',
          html`With ${code('href')} the button renders a link. Inside a form, ${code('type')} works like on a native button (submit is the default).`,
          row([
            html`<baroni-button href="#" variant="secondary">Go to page</baroni-button>`,
            html`<form data-demo @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = 'Submitted'; }} style="display:flex;gap:var(--baroni-space-sm);align-items:center">
              <baroni-button>Submit form</baroni-button><baroni-button type="reset" variant="ghost">Reset</baroni-button><output class="bf-muted"></output>
            </form>`,
          ]),
        )}
        ${section('Full width', '', html`<div style="max-inline-size:24rem"><baroni-button full-width type="button">Continue</baroni-button></div>`)}
        ${section(
          'Right-to-left',
          html`Padding and icon order flip automatically. Directional icons need ${code('flip-rtl')}, so pass the icon through the ${code('end')} slot.`,
          html`<div dir="rtl">${row([html`<baroni-button type="button">Next<baroni-icon slot="end" name="arrow-right" flip-rtl size="inherit" style="font-size:var(--baroni-button-icon-size-md)"></baroni-icon></baroni-button>`])}</div>`,
        )}
      `,
      'Components',
    ),
};
