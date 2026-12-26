import { section, codeBlock, example, note } from '../lib/html.js';

export const description = 'Light and dark themes, three densities and a brand palette generated from one color.';

export const body = () => `
${note('Build a theme in the <a href="../playground/">playground</a>: pick a color or a logo, see it on real components and export the CSS.')}
${section(
  'Theme',
  `<p>Without any attribute, the page follows the operating system setting. Force a theme with <code>data-theme</code> on any element; everything inside follows it.</p>
${example({
  layout: 'free',
  html: `
<div class="theme-pair">
  <div class="theme-pane" data-theme="light">
    <p class="theme-pane-title">data-theme="light"</p>
    <baroni-button>Primary</baroni-button>
    <baroni-button variant="secondary" type="button">Secondary</baroni-button>
  </div>
  <div class="theme-pane" data-theme="dark">
    <p class="theme-pane-title">data-theme="dark"</p>
    <baroni-button>Primary</baroni-button>
    <baroni-button variant="secondary" type="button">Secondary</baroni-button>
  </div>
</div>`,
  code: `<html data-theme="dark">  <!-- whole app -->
<section data-theme="light">  <!-- one area -->`,
})}`,
)}
${section(
  'Density',
  `<p><code>data-density</code> sets how much space controls take: <code>compact</code>, <code>default</code> or <code>comfortable</code>. See <a href="../foundations/density/">Density</a>.</p>
${codeBlock(`<html data-density="compact">`)}`,
)}
${section(
  'Brand color',
  `<p>The whole palette is generated in OKLCH from seed colors in <code>packages/tokens/baroni.config.json</code>. Change the brand seed and run the generator; every scale from 50 to 950 is rebuilt, and the contrast tests check that text stays readable.</p>
${codeBlock(`{
  "brand": "#6855d7"
}`, 'js')}
${codeBlock('npm run palette && npm run build:tokens', 'shell')}
${note('After a token change, sync Figma with <code>npm run figma:export</code> so designers get the same values.')}`,
)}
${section(
  'Ready-made themes',
  `<p>Want the look of a phone system instead? Two optional themes, iOS Liquid Glass and Android, come as CSS files you can download and load after <code>tokens.css</code>. See <a href="../themes/">Ready-made themes</a>.</p>`,
)}
${section(
  'Override tokens',
  `<p>Tokens are CSS variables, so you can override any of them for a part of the page. Override semantic or component tokens, never primitives.</p>
${example({
  html: `
<div style="--baroni-button-radius: var(--baroni-radius-full)">
  <baroni-button>Rounded</baroni-button>
  <baroni-button variant="secondary" type="button">Rounded</baroni-button>
</div>`,
})}`,
)}
`;
