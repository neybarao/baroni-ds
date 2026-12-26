import { STYLES } from '../landing/styles.js';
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
  `<p>Two themes follow the current look of a phone system. They change tokens and a few CSS parts, so the components and your code stay the same. Load one after <code>tokens.css</code>, or change its color and font first in the <a href="../playground/">playground</a>.</p>
<table>
  <thead><tr><th scope="col">Theme</th><th scope="col">Follows</th><th scope="col">Files</th></tr></thead>
  <tbody>${Object.values(STYLES)
    .map((s) => `<tr><td>${s.label}</td><td>${s.basis}</td><td><a href="../themes/${s.file}.css" download>${s.file}.css</a>, <a href="../themes/${s.file}.design.md" download>${s.file}.design.md</a></td></tr>`)
    .join('')}</tbody>
</table>
${codeBlock(`import '@neybarao/baroni-tokens/tokens.css';
import './ios-liquid-glass.css';`, 'js')}
<ul>
  <li><strong>Fonts.</strong> Apple's font shows only on Apple devices, because its license does not allow it on websites; other devices get Inter. The Android theme uses Google Sans Flex. Load <code>@fontsource-variable/inter</code> or <code>@fontsource-variable/google-sans-flex</code>.</li>
  <li><strong>Glass.</strong> It blurs, tints and catches light at the edge. It does not bend what is behind it like the native one: browsers have no common way to do that.</li>
  <li><strong>Lists.</strong> Add <code>data-list</code> to a <code>&lt;baroni-card&gt;</code> and its children (switches, sliders, progress, and on iOS also text fields and selects) become the rows of a native list, with the control at the end of the row.</li>
  <li><strong>Tab bar.</strong> Add <code>data-tab-bar</code> to a <code>&lt;baroni-app-header&gt;</code> placed last in the page. Its links, each with an icon and a short label, become the bottom bar of a phone app. Both attributes work only with these two themes.</li>
  <li><strong>Contrast.</strong> Text meets WCAG AA, on glass too. As on the native system, the iOS theme draws fields without a border, the off switch in light gray and the on switch in Apple's green, below the 3:1 the default theme keeps for control edges. They get a stronger edge when a person asks for more contrast in the system settings.</li>
</ul>
${note('These themes are inspired by those systems. Baroni is not affiliated with Apple or Google.')}`,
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
