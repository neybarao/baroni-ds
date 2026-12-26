import { section, example, note } from '../lib/html.js';
import { components, tokens } from '../lib/data.js';

export const description =
  'A design system for web apps on desktop, mobile web and PWA: design tokens, Web Components and Figma, kept in sync from one source of truth.';

const card = (href, icon, title, text) =>
  `<a class="card" href="${href}"><span class="card-title"><baroni-icon name="${icon}" size="sm"></baroni-icon>${title}</span><p>${text}</p></a>`;

export const body = () => `
${section(
  'What is Baroni',
  `<p>Baroni gives a product team one shared language for interfaces: the same colors, type, spacing and components in Figma and in code. It is built for the web only and works with any framework, because every component is a standard Web Component.</p>
${example({
  html: `
<baroni-button>Create project</baroni-button>
<baroni-button variant="secondary" icon-start="upload" type="button">Import</baroni-button>
<baroni-button variant="ghost" icon-only icon-start="settings" label="Settings" type="button"></baroni-button>`,
})}
<p>Everything on this site is live. Switch the theme and density in the header and every example updates, because the examples use the real components and tokens.</p>`,
)}
${section(
  'Principles',
  `<ul class="checklist">
  <li><strong>One source of truth.</strong> Tokens are JSON files in the repository. The CSS, the Figma variables and these docs are generated from them.</li>
  <li><strong>Tokens before overrides.</strong> Change a token to restyle every component. Slots and CSS parts come after.</li>
  <li><strong>Accessible by default.</strong> WCAG AA contrast is checked in tests, every control has a visible focus ring and an accessible name.</li>
  <li><strong>Any framework.</strong> Web Components with Shadow DOM work in plain HTML, React, Vue, Svelte or Angular.</li>
  <li><strong>Agent-first.</strong> Every component has a <code>component.json</code> spec and every token is in a manifest, so AI agents can build with the system without guessing.</li>
</ul>`,
)}
${section(
  'At a glance',
  `<div class="cards">
  ${card('../foundations/colors/', 'palette', 'Foundations', `${tokens.length} tokens for color, type, spacing, density, elevation and motion.`)}
  ${card('../components/button/', 'grid', 'Components', `${Object.keys(components).length} components: buttons, form fields and icons.`)}
  ${card('../theming/', 'contrast', 'Theming', 'Light and dark themes, three densities and a brand color you can change.')}
  ${card('../themes/', 'palette', 'Ready-made themes', 'Optional iOS Liquid Glass and Android themes, to download and add to your app.')}
  ${card('../ai-agents/', 'ai-agent', 'For AI agents', 'Specs, manifest and rules written for agents.')}
</div>`,
)}
${section(
  'Status',
  `<p>Milestones 1 to 7 are complete: tokens, form elements, feedback, overlays, navigation, data display, date and range pickers and data grid, in code, Figma and docs. Components are marked <strong>beta</strong> until the first release.</p>
${note('The brand color is <code>#6855d7</code>, shared with Baroni Icons. Changing the seed regenerates the whole palette, so products can use their own brand.')}`,
)}
`;
