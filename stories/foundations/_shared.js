import { html } from 'lit';
import manifest from '@neybarao/baroni-tokens/manifest.json';

export const tokens = manifest.tokens;
export const byName = Object.fromEntries(tokens.map((t) => [t.name, t]));

/** Tokens whose name starts with the given prefix, in source order. */
export const group = (prefix) => tokens.filter((t) => t.name.startsWith(`${prefix}.`));

/** Value of a token in the theme/density chosen in the toolbar. */
export function valueIn(token, globals) {
  if (!token.modes) return token.value;
  const theme = globals?.theme === 'dark' ? 'dark' : globals?.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  return token.modes[theme]?.value ?? token.modes[globals?.density ?? 'default']?.value ?? token.modes.default?.value;
}

/** px value from the DTCG source (what designers see in Figma). */
export function px(token, globals) {
  const source = token.modes ? (token.modes[globals?.density]?.source ?? token.modes.default?.source) : token.source;
  const resolve = (s) => {
    if (typeof s === 'string' && s.startsWith('{')) {
      const target = byName[s.slice(1, -1)];
      return target ? resolve(target.modes ? (target.modes[globals?.density]?.source ?? target.modes.default.source) : target.source) : s;
    }
    return s;
  };
  const v = resolve(source);
  return v && typeof v === 'object' && 'unit' in v ? `${v.value}${v.unit}` : '';
}

export const code = (s) => html`<code class="bf-code">${s}</code>`;

export const page = (title, intro, body, eyebrow = 'Foundations') => html`
  <style>
    ${styles}
  </style>
  <article class="bf-page">
    <header class="bf-header">
      <p class="bf-eyebrow">${eyebrow}</p>
      <h1 class="bf-title">${title}</h1>
      <p class="bf-intro">${intro}</p>
    </header>
    ${body}
  </article>
`;

export const section = (title, description, body) => html`
  <section class="bf-section">
    <h2 class="bf-h2">${title}</h2>
    ${description ? html`<p class="bf-text">${description}</p>` : ''}
    ${body}
  </section>
`;

// The documentation pages themselves are styled with Baroni semantic tokens.
const styles = `
  .bf-page { max-inline-size: 72rem; margin-inline: auto; padding: var(--baroni-space-2xl) var(--baroni-space-xl); color: var(--baroni-color-text-primary); }
  .bf-header { margin-block-end: var(--baroni-space-2xl); }
  .bf-eyebrow { margin: 0 0 var(--baroni-space-xs); font-size: var(--baroni-text-sm-size); line-height: var(--baroni-text-sm-line-height); color: var(--baroni-color-text-brand); font-weight: var(--baroni-text-weight-medium); text-transform: uppercase; letter-spacing: 0.08em; }
  .bf-title { margin: 0; font-size: var(--baroni-heading-h2-size); line-height: var(--baroni-heading-h2-line-height); font-weight: var(--baroni-heading-weight); letter-spacing: var(--baroni-heading-letter-spacing); }
  .bf-intro { margin: var(--baroni-space-sm) 0 0; max-inline-size: 48rem; font-size: var(--baroni-text-lg-size); line-height: var(--baroni-text-lg-line-height); color: var(--baroni-color-text-secondary); }
  .bf-section { margin-block-end: var(--baroni-space-3xl); }
  .bf-h2 { margin: 0 0 var(--baroni-space-xs); font-size: var(--baroni-heading-h4-size); line-height: var(--baroni-heading-h4-line-height); font-weight: var(--baroni-heading-weight); }
  .bf-h3 { margin: var(--baroni-space-lg) 0 var(--baroni-space-sm); font-size: var(--baroni-text-lg-size); line-height: var(--baroni-text-lg-line-height); font-weight: var(--baroni-text-weight-semibold); text-transform: capitalize; }
  .bf-text { margin: 0 0 var(--baroni-space-lg); max-inline-size: 48rem; font-size: var(--baroni-text-md-size); line-height: var(--baroni-text-md-line-height); color: var(--baroni-color-text-secondary); }
  .bf-code { font-family: var(--baroni-font-family-mono); font-size: var(--baroni-text-xs-size); line-height: var(--baroni-text-xs-line-height); color: var(--baroni-color-text-secondary); overflow-wrap: anywhere; }
  .bf-muted { color: var(--baroni-color-text-tertiary); font-size: var(--baroni-text-xs-size); line-height: var(--baroni-text-xs-line-height); }
  .bf-card { background: var(--baroni-color-background-surface); border: var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle); border-radius: var(--baroni-radius-lg); padding: var(--baroni-space-lg); }
  .bf-table { inline-size: 100%; border-collapse: collapse; font-size: var(--baroni-text-sm-size); line-height: var(--baroni-text-sm-line-height); background: var(--baroni-color-background-surface); border-radius: var(--baroni-radius-lg); overflow: hidden; }
  .bf-table th { text-align: start; font-weight: var(--baroni-text-weight-semibold); color: var(--baroni-color-text-secondary); padding: var(--baroni-space-sm) var(--baroni-space-md); border-block-end: var(--baroni-border-width-sm) solid var(--baroni-color-border-default); }
  .bf-table td { padding: var(--baroni-space-sm) var(--baroni-space-md); border-block-end: var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle); vertical-align: middle; }
  .bf-grid { display: grid; gap: var(--baroni-space-md); grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); }
  .bf-scale { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); border-radius: var(--baroni-radius-lg); overflow: hidden; border: var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle); }
  .bf-step { min-block-size: 5.5rem; padding: var(--baroni-space-xs); display: flex; flex-direction: column; justify-content: flex-end; gap: var(--baroni-space-3xs); font-size: var(--baroni-text-xs-size); line-height: var(--baroni-text-xs-line-height); }
  .bf-swatch { display: flex; gap: var(--baroni-space-sm); align-items: center; }
  .bf-chip { inline-size: 2.5rem; block-size: 2.5rem; border-radius: var(--baroni-radius-md); border: var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle); flex: none; }
  .bf-pass { color: var(--baroni-color-feedback-success-text); font-weight: var(--baroni-text-weight-semibold); }
  .bf-fail { color: var(--baroni-color-feedback-danger-text); font-weight: var(--baroni-text-weight-semibold); }
  .bf-bar { block-size: var(--baroni-space-md); background: var(--baroni-color-brand-default); border-radius: var(--baroni-radius-xs); }
`;
