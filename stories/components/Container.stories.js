import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-container/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Centers page content, limits its width and keeps space at the screen edges.';
const fill = (label) => html`<div style="padding:var(--baroni-space-sm);border-radius:var(--baroni-radius-md);background:var(--baroni-color-brand-subtle);color:var(--baroni-color-text-primary)">${label}</div>`;

export default { title: 'Components/Container', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Container',
      intro,
      html`
        ${section('Sizes', html`${code('size')} picks the maximum width from the breakpoint scale; the default is ${code('lg')}.`, html`
          <div style="display:grid;gap:var(--baroni-space-sm);background:var(--baroni-color-background-surface-sunken);padding-block:var(--baroni-space-sm)">
            <baroni-container data-c="sm" size="sm">${fill('sm (40rem)')}</baroni-container>
            <baroni-container data-c="md" size="md">${fill('md (48rem)')}</baroni-container>
            <baroni-container data-c="lg">${fill('lg (64rem, default)')}</baroni-container>
            <baroni-container data-c="flush" size="sm" flush>${fill('sm, flush (no padding)')}</baroni-container>
          </div>`)}
      `,
      'Components',
    ),
};
