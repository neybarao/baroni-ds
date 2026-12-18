import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A short, static label for a status, a category or a count. The text carries the meaning; color only reinforces it.';
const VARIANTS = ['neutral', 'brand', 'info', 'success', 'warning', 'danger'];
const ICONS = { neutral: 'clock', brand: 'tag', info: 'info', success: 'check-circle', warning: 'warning', danger: 'error' };
const LABELS = { neutral: 'Draft', brand: 'New', info: 'In review', success: 'Paid', warning: 'Expiring', danger: 'Failed' };
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-sm);align-items:center">${content}</div>`;

export default { title: 'Components/Badge', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Paid', variant: 'success', appearance: 'subtle', size: 'md', icon: 'check-circle' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    appearance: { control: 'inline-radio', options: ['subtle', 'solid'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: (a) =>
    page(
      'Badge',
      intro,
      html`<div class="bf-card">
        <baroni-badge variant=${a.variant} appearance=${a.appearance} size=${a.size} icon=${a.icon}>${a.label}</baroni-badge>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Badge overview',
      intro,
      html`
        ${section(
          'Variants',
          html`${code('subtle')} (default) uses a tinted background. ${code('solid')} is for the one status that must stand out.`,
          html`<div style="display:grid;gap:var(--baroni-space-md)">
            ${row(VARIANTS.map((v) => html`<baroni-badge data-variant=${v} data-appearance="subtle" variant=${v}>${LABELS[v]}</baroni-badge>`))}
            ${row(VARIANTS.map((v) => html`<baroni-badge data-variant=${v} data-appearance="solid" variant=${v} appearance="solid">${LABELS[v]}</baroni-badge>`))}
          </div>`,
        )}
        ${section(
          'With icons',
          'The icon is decorative; the text still says what it means.',
          row(VARIANTS.map((v) => html`<baroni-badge variant=${v} icon=${ICONS[v]}>${LABELS[v]}</baroni-badge>`)),
        )}
        ${section(
          'Sizes',
          html`${code('sm')} is 20px high and ${code('md')} 24px. Badges are labels, not controls, so they do not follow density.`,
          row(['sm', 'md'].map((s) => html`<baroni-badge data-size=${s} size=${s} variant="brand" icon="tag">Size ${s}</baroni-badge>`)),
        )}
        ${section(
          'Long text',
          'Text stays on one line and is cut with an ellipsis when the container is too narrow.',
          html`<div style="max-inline-size:8rem"><baroni-badge data-long variant="info">Waiting for approval from finance</baroni-badge></div>`,
        )}
      `,
      'Components',
    ),
};
