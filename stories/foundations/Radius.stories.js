import { html } from 'lit';
import { page, code, group, px } from './_shared.js';

export default {
  title: 'Foundations/Radius',
  parameters: { controls: { disable: true } },
};

export const Radius = {
  render: (_, { globals }) =>
    page(
      'Radius',
      'Corner radius in t-shirt sizes. Full makes pills and circles.',
      html`<div class="bf-grid">
        ${[...group('radius'), ...group('border-width')].map(
          (t) => html`<div class="bf-card" style="display:flex;gap:var(--baroni-space-md);align-items:center">
            <div
              style="inline-size:4rem;block-size:4rem;flex:none;background:var(--baroni-color-brand-subtle);border:${t.name.startsWith('border') ? `var(${t.cssVar})` : 'var(--baroni-border-width-md)'} solid var(--baroni-color-border-brand);border-radius:${t.name.startsWith('radius') ? `var(${t.cssVar})` : 'var(--baroni-radius-md)'}"
            ></div>
            <div><div>${t.name}</div><div class="bf-muted">${px(t, globals)}</div>${code(t.cssVar)}</div>
          </div>`,
        )}
      </div>`,
    ),
};
