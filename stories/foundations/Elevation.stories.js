import { html } from 'lit';
import { page, code, group } from './_shared.js';

export default {
  title: 'Foundations/Elevation',
  parameters: { controls: { disable: true } },
};

export const Elevation = {
  render: () =>
    page(
      'Elevation',
      'Shadows from xs to xl. Dark mode uses stronger shadows, because dark surfaces hide them; raised surfaces in dark mode also get lighter.',
      html`<div class="bf-grid" style="gap:var(--baroni-space-xl);padding:var(--baroni-space-lg);background:var(--baroni-color-background-canvas)">
        ${group('elevation').map(
          (t) => html`<div
            style="background:var(--baroni-color-background-surface-raised);border-radius:var(--baroni-radius-lg);padding:var(--baroni-space-lg);min-block-size:7rem;box-shadow:var(${t.cssVar})"
          >
            <div>${t.name.split('.').pop()}</div>
            ${code(t.cssVar)}
          </div>`,
        )}
      </div>`,
    ),
};
