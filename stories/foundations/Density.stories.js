import { html } from 'lit';
import { page, section, code, group, px } from './_shared.js';

export default {
  title: 'Foundations/Density',
  parameters: { controls: { disable: true } },
};

export const Density = {
  render: (_, { globals }) =>
    page(
      'Density',
      html`Compact, default and comfortable. Switch with the Density menu in the toolbar, or with ${code('data-density')} on any element. Density changes control heights, paddings and gaps, always on the 4px grid; buttons and inputs read them through their component tokens.`,
      html`
        ${section(
          `Controls · ${globals.density}`,
          '',
          html`<div class="bf-card" style="display:flex;flex-wrap:wrap;gap:var(--baroni-control-gap);align-items:center">
            ${['xs', 'sm', 'md', 'lg'].map(
              (s) => html`<div
                style="display:inline-flex;align-items:center;block-size:var(--baroni-control-height-${s});padding-inline:var(--baroni-control-padding-inline-${s});border:var(--baroni-border-width-sm) solid var(--baroni-color-border-strong);border-radius:var(--baroni-radius-md);background:var(--baroni-color-background-surface);font-size:var(--baroni-text-sm-size)"
              >
                ${s}
              </div>`,
            )}
          </div>`,
        )}
        ${section(
          'Tokens',
          '',
          html`<table class="bf-table">
            <thead><tr><th>Token</th><th>Compact</th><th>Default</th><th>Comfortable</th></tr></thead>
            <tbody>
              ${group('control').map(
                (t) => html`<tr>
                  <td>${code(t.cssVar)}</td>
                  ${['compact', 'default', 'comfortable'].map((d) => html`<td>${px(t, { density: d })}</td>`)}
                </tr>`,
              )}
            </tbody>
          </table>`,
        )}
      `,
    ),
};
