import { html } from 'lit';
import { page, section, code, group, px } from './_shared.js';

export default {
  title: 'Foundations/Layout',
  parameters: { controls: { disable: true } },
};

export const BreakpointsAndLayers = {
  name: 'Breakpoints and layers',
  render: (_, { globals }) =>
    page(
      'Breakpoints and layers',
      'Mobile-first breakpoints (min-width) and named z-index layers.',
      html`
        ${section(
          'Breakpoints',
          html`CSS variables cannot be used inside ${code('@media')}, so these values are also in ${code('tokens.manifest.json')} for build tools.`,
          html`<table class="bf-table">
            <thead><tr><th>Token</th><th>px</th><th>rem</th></tr></thead>
            <tbody>${group('breakpoint').map((t) => html`<tr><td>${code(t.cssVar)}</td><td>${px(t, globals)}</td><td>${t.value}</td></tr>`)}</tbody>
          </table>`,
        )}
        ${section(
          'Z-index layers',
          'Lowest to highest. Use the layer name, never a raw number.',
          html`<table class="bf-table">
            <thead><tr><th>Token</th><th>Value</th></tr></thead>
            <tbody>${group('z-index').map((t) => html`<tr><td>${code(t.cssVar)}</td><td>${t.value}</td></tr>`)}</tbody>
          </table>`,
        )}
      `,
    ),
};
