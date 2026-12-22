import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-grid/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Lays children out in equal columns: a fixed number, or as many as fit.';
const box = (label, style = '') => html`<div style="padding:var(--baroni-space-sm);border-radius:var(--baroni-radius-md);background:var(--baroni-color-brand-subtle);color:var(--baroni-color-text-primary);${style}">${label}</div>`;

export default { title: 'Components/Grid', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Grid',
      intro,
      html`
        ${section('Columns', html`${code('columns="3"')}: three equal columns. A cell spans two with ${code('grid-column: span 2')}.`, html`<baroni-grid data-g="cols" columns="3" style="max-inline-size:36rem">${box('1')}${box('2')}${box('3')}${box('4 (span 2)', 'grid-column:span 2')}${box('5')}</baroni-grid>`)}
        ${section('Responsive', html`${code('min-column="10rem"')}: as many columns as fit, each at least 10rem wide.`, html`<baroni-grid data-g="auto" min-column="10rem" gap="sm" style="max-inline-size:36rem">${box('A')}${box('B')}${box('C')}${box('D')}${box('E')}</baroni-grid>`)}
      `,
      'Components',
    ),
};
