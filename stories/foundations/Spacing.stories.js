import { html } from 'lit';
import { page, code, group, px } from './_shared.js';

export default {
  title: 'Foundations/Spacing',
  parameters: { controls: { disable: true } },
};

export const Spacing = {
  render: (_, { globals }) =>
    page(
      'Spacing',
      'Gaps, margins and paddings in t-shirt sizes on the 8pt grid (4 and 2 for fine details). Designers see px in Figma; code uses rem, so spacing grows with the user’s font size.',
      html`<table class="bf-table">
        <thead><tr><th>Token</th><th>px</th><th>rem</th><th></th></tr></thead>
        <tbody>
          ${group('space').map(
            (t) => html`<tr>
              <td>${code(t.cssVar)}</td>
              <td>${px(t, globals)}</td>
              <td>${t.value}</td>
              <td style="inline-size:50%"><div class="bf-bar" style="inline-size:var(${t.cssVar})"></div></td>
            </tr>`,
          )}
        </tbody>
      </table>`,
    ),
};
