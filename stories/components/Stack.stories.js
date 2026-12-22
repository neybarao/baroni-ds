import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-stack/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Lays children out in a column or a row with a gap from the space scale.';
const box = (label) => html`<div style="padding:var(--baroni-space-sm);border-radius:var(--baroni-radius-md);background:var(--baroni-color-brand-subtle);color:var(--baroni-color-text-primary)">${label}</div>`;

export default { title: 'Components/Stack', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Stack',
      intro,
      html`
        ${section('Vertical', html`The default: a column with ${code('gap="md"')}.`, html`<baroni-stack data-s="vertical" style="max-inline-size:20rem">${box('One')}${box('Two')}${box('Three')}</baroni-stack>`)}
        ${section(
          'Horizontal',
          html`${code('direction="horizontal"')} with ${code('gap="xs"')} and ${code('justify="end"')}.`,
          html`<baroni-stack data-s="row" direction="horizontal" gap="xs" justify="end" style="max-inline-size:30rem">
            <baroni-button variant="secondary">Cancel</baroni-button>
            <baroni-button>Save</baroni-button>
          </baroni-stack>`,
        )}
        ${section(
          'Wrap and align',
          html`${code('wrap')} moves children to new lines; ${code('align="center"')} centers them across the row.`,
          html`<baroni-stack data-s="wrap" direction="horizontal" wrap align="center" gap="sm" style="max-inline-size:16rem">${box('Alpha')}${box('Beta')}${box('Gamma')}${box('Delta')}</baroni-stack>`,
        )}
      `,
      'Components',
    ),
};
