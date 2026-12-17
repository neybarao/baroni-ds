import { html } from 'lit';
import { page, section, code, tokens } from './_shared.js';

export default {
  title: 'Foundations/Overview',
  parameters: { controls: { disable: true } },
};

const count = (tier) => tokens.filter((t) => t.tier === tier).length;

export const Overview = {
  render: () =>
    page(
      'Baroni Design System',
      'Tokens are the single source of truth for every visual decision. They are written once in the repository (W3C DTCG JSON) and built to CSS custom properties. Use the Theme and Density menus in the toolbar above to see every page in light or dark mode and in each density.',
      html`
        ${section(
          'Three tiers',
          '',
          html`<div class="bf-grid">
            <div class="bf-card">
              <h3 class="bf-h3">Primitive · ${count('primitive')}</h3>
              <p class="bf-text">Raw values: the OKLCH color scales, the base-4 size scale, font sizes, durations. ${code('--baroni-color-brand-600')}</p>
            </div>
            <div class="bf-card">
              <h3 class="bf-h3">Semantic · ${count('semantic')}</h3>
              <p class="bf-text">Meaning and context: text, background, border, spacing, radius, elevation. Change with theme and density. ${code('--baroni-color-text-primary')}</p>
            </div>
            <div class="bf-card">
              <h3 class="bf-h3">Component · ${count('component')}</h3>
              <p class="bf-text">Decisions for one component, pointing at semantic tokens. Components never use primitives. ${code('--baroni-button-height-md')}</p>
            </div>
          </div>`,
        )}
        ${section(
          'Using the tokens',
          'Load one CSS file. Light or dark follows the operating system unless an attribute forces it, and any section of a page can switch theme or density on its own.',
          html`<div class="bf-card">
            <pre class="bf-code" style="margin:0;white-space:pre-wrap">${`<link rel="stylesheet" href="@neybarao/baroni-tokens/tokens.css">

<html data-theme="dark" data-density="compact">   <!-- optional -->

.card {
  background: var(--baroni-color-background-surface);
  padding: var(--baroni-space-lg);
  border-radius: var(--baroni-radius-lg);
  box-shadow: var(--baroni-elevation-sm);
}`}</pre>
          </div>`,
        )}
        ${section(
          'Brand theming',
          html`Every color scale is generated from one seed color in ${code('packages/tokens/baroni.config.json')}. Change the brand seed, run ${code('npm run palette')}, and all 11 steps (50 to 950), the semantic colors and the contrast checks follow.`,
          '',
        )}
      `,
    ),
};
