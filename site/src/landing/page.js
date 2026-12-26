// The promotional landing page at the root of the site. Same bundle rules as the docs: real components,
// Baroni tokens only, and every number and spec on the page is read from the system's own files.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, codeBlock, highlightCode } from '../lib/html.js';
import { logo } from '../lib/layout.js';
import { commandMenu, pageDocument, seedPicker, segmented, siteHeader } from './chrome.js';
import { themeCards, themesCss } from './demo.js';
import { LANDING_TINT, themeCss } from './theme.js';
import { byName, components, repoRoot, tokens } from '../lib/data.js';

const count = Object.keys(components).length;
const tokenCount = tokens.length.toLocaleString('en');
const pairCount = JSON.parse(readFileSync(join(repoRoot, 'packages/tokens/contrast-pairs.json'), 'utf8')).pairs.length;
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900];

export const title = 'Baroni Design System: a design system that becomes your brand';
export const description = `A design system for the web: ${count} accessible components, ready for AI agents and fully customizable. Built on Web Components, so it works in any framework.`;

/** The start of a real component.json, shortened to what fits on the page. */
const specExcerpt = () => {
  const spec = components['baroni-button'];
  const pick = ({ type, enum: values, default: def }) => ({ type, ...(values && { enum: values }), ...(def && { default: def }) });
  return JSON.stringify(
    {
      name: spec.name,
      import: spec.import,
      attributes: { variant: pick(spec.attributes.variant), size: pick(spec.attributes.size) },
      accessibility: spec.accessibility.slice(0, 1),
    },
    null,
    2,
  );
};

/** The same button in each framework. */
const FRAMEWORKS = [
  ['html', 'HTML', `<baroni-button>Save</baroni-button>

<script type="module">
  import '@neybarao/baroni-components/button';
  document.querySelector('baroni-button').addEventListener('click', save);
</script>`],
  ['react', 'React', `// React 19
import '@neybarao/baroni-components/button';

export function Save() {
  return <baroni-button onClick={save}>Save</baroni-button>;
}`],
  ['vue', 'Vue', `<script setup>
// Vue build option: isCustomElement: (tag) => tag.startsWith('baroni-')
import '@neybarao/baroni-components/button';
</script>

<template>
  <baroni-button @click="save">Save</baroni-button>
</template>`],
  ['svelte', 'Svelte', `<script>
  import '@neybarao/baroni-components/button';
</script>

<baroni-button onclick={save}>Save</baroni-button>`],
  ['angular', 'Angular', `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import '@neybarao/baroni-components/button';

@Component({
  selector: 'save-button',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: '<baroni-button (click)="save()">Save</baroni-button>',
})
export class SaveButton { save() {} }`],
];

/** Alias chain of a token, from the component tier down, read from the manifest. */
const chain = (name) => {
  const t = byName[name];
  const source = t.modes ? t.modes.light.source : t.source;
  return typeof source === 'string' ? [name, ...chain(source.replace(/[{}]/g, ''))] : [name];
};

const sectionHead = (id, chip, heading, text) => `<header class="head">
    <p class="chip">${chip}</p>
    <h2 id="${id}">${heading}</h2>
    <p>${text}</p>
  </header>`;

/**
 * @param {{ base: string, docPages: Record<string, string> }} options
 *   base: site base path. docPages: docs page slug of every component tag.
 */
export const body = ({ base, docPages }) => {
  const docs = (slug) => `${base}${slug}/`;
  return `
${siteHeader({ base })}

<main id="content">
<section class="hero" aria-labelledby="hero-title">
  <div class="frame">
    <a class="news" href="#themes"><span class="news-tag">New</span><span>iOS Liquid Glass and Android themes</span><baroni-icon name="chevron-right" size="xs"></baroni-icon></a>
    <h1 id="hero-title">A design system that becomes <span class="mark">your brand</span></h1>
    <p class="lead">${count} accessible components for the web, documented for people and AI agents, and restyled from a single color.</p>
    <div class="actions">
      <baroni-button class="ink" size="lg" href="${docs('introduction')}">Read the docs</baroni-button>
      <baroni-button class="soft" size="lg" variant="secondary" icon-start="palette" href="${base}playground/">Open the playground</baroni-button>
    </div>
  </div>
</section>

<section aria-label="In short">
  <div class="frame trio">
    <article class="tile">
      <div class="tile-art art-parts" inert aria-hidden="true">
        <div class="bit"><baroni-avatar name="Ana Souza" size="sm"></baroni-avatar><span>Ana Souza</span><baroni-badge variant="success">Active</baroni-badge></div>
        <div class="bit bit-end"><baroni-switch label="Reminders" checked></baroni-switch></div>
        <div class="bit"><baroni-button type="button" size="sm" variant="ghost">Cancel</baroni-button><baroni-button type="button" size="sm">Create invoice</baroni-button></div>
      </div>
      <h2>Components</h2>
      <p><strong>${count} components</strong>, from a button to a <strong>data grid</strong> with thousands of rows.</p>
    </article>
    <article class="tile">
      <div class="tile-art art-agent" aria-hidden="true">
        <p class="bubble">Add a payment form</p>
        <p class="read"><baroni-icon name="sparkles" size="sm"></baroni-icon>Reading <code>baroni-text-field</code></p>
        <p class="read read-2"><baroni-icon name="sparkles" size="sm"></baroni-icon>Reading <code>baroni-select</code></p>
      </div>
      <h2>AI ready</h2>
      <p>Every component has a <strong>spec your AI agent can read</strong>, so it does not have to guess.</p>
    </article>
    <article class="tile">
      <div class="tile-art art-color">
        <div class="bars" aria-hidden="true">${STEPS.map((step) => `<span style="--step:var(--baroni-color-brand-${step})"></span>`).join('')}</div>
        ${seedPicker('seed-hero')}
      </div>
      <h2>Fully customizable</h2>
      <p><strong>Pick a color</strong> and this whole page <strong>follows</strong>. It is built with Baroni.</p>
    </article>
  </div>
</section>

<section aria-labelledby="frameworks-title">
  <div class="frame works">
    <h2 id="frameworks-title">Works in the framework you already use</h2>
    <baroni-tabs label="Framework" value="html">
      ${FRAMEWORKS.map(([id, label]) => `<baroni-tab panel="${id}">${label}</baroni-tab>`).join('\n      ')}
      ${FRAMEWORKS.map(([id, , sample]) => `<baroni-tab-panel name="${id}">${codeBlock(sample, id === 'html' ? 'html' : 'js')}</baroni-tab-panel>`).join('\n      ')}
    </baroni-tabs>
  </div>
</section>

<section id="components" aria-labelledby="components-title">
  <div class="frame">
  ${sectionHead('components-title', 'Components', `${count} components, including the hard ones`, 'These are the real ones. Try them with the mouse or only the keyboard.')}
  <div class="bento">
    <div class="cell cell-grid">
      <h3><a href="${docs('components/data-grid')}">Data grid</a></h3>
      <p>Sort, select, resize and edit. This one holds 5,000 rows and renders only those in view.</p>
      <baroni-data-grid id="show-grid" caption="Shipments" hide-caption selection="multiple" row-key="id" virtual resizable size="sm"></baroni-data-grid>
    </div>
    <div class="cell cell-command">
      <h3><a href="${docs('components/command-menu')}">Command menu</a></h3>
      <p>Press <kbd>Ctrl</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> anywhere on this page.</p>
      <baroni-button class="soft" type="button" variant="secondary" icon-start="search" data-open-command>Search this site</baroni-button>
    </div>
    <div class="cell cell-tree">
      <h3><a href="${docs('components/tree')}">Tree</a></h3>
      <baroni-tree label="Project files" selection="single" value="button.ts">
        <baroni-tree-item label="src" icon="folder" expanded>
          <baroni-tree-item label="button.ts" icon="document"></baroni-tree-item>
          <baroni-tree-item label="card.ts" icon="document"></baroni-tree-item>
        </baroni-tree-item>
        <baroni-tree-item label="docs" icon="folder">
          <baroni-tree-item label="guide.md" icon="document"></baroni-tree-item>
        </baroni-tree-item>
      </baroni-tree>
    </div>
    <div class="cell cell-calendar">
      <h3><a href="${docs('components/date-range-picker')}">Date ranges</a></h3>
      <baroni-calendar id="show-calendar" selection="range"></baroni-calendar>
    </div>
    <div class="cell cell-fields">
      <h3><a href="${docs('components/multi-select')}">Form fields</a></h3>
      <div class="stack">
        <baroni-multi-select label="Skills" placeholder="Search skills">
          <option value="accessibility" selected>Accessibility</option>
          <option value="motion">Motion</option>
          <option value="research" selected>Research</option>
          <option value="typography">Typography</option>
          <option value="writing">Writing</option>
        </baroni-multi-select>
        <baroni-range-slider label="Budget" min="0" max="500" step="10" value-start="120" value-end="340" show-value></baroni-range-slider>
        <baroni-time-field label="Start time" value="09:30"></baroni-time-field>
      </div>
    </div>
  </div>
  <h3 class="all-title" id="all-title">All ${count}</h3>
  <ul class="all" aria-labelledby="all-title">
    ${Object.keys(components)
      .sort()
      .map((tag) => `<li><a href="${docs(docPages[tag])}">${esc(tag.replace('baroni-', '').replaceAll('-', ' '))}</a></li>`)
      .join('')}
  </ul>
  </div>
</section>

<section id="ai-ready" aria-labelledby="ai-title">
  <div class="frame">
  ${sectionHead('ai-title', 'AI ready', 'Your AI agent can read the manual', 'Each component ships with a spec: attributes, slots, events, tokens and accessibility notes. An agent looks up what exists instead of inventing it.')}
  <ol class="flow">
    <li class="cell">
      <h3>You ask</h3>
      <p class="bubble">Add a payment form with an email, a plan and a way to save the card.</p>
      <p class="flow-note">An example request, in plain words.</p>
    </li>
    <li class="cell">
      <h3>It reads the specs</h3>
      <pre class="spec" tabindex="0" aria-label="Start of the button spec"><code>${highlightCode(specExcerpt())}</code></pre>
    </li>
    <li class="cell">
      <h3>It uses real components</h3>
      <div class="stack">
        <baroni-text-field label="Email" type="email" icon-start="mail" placeholder="name@company.com"></baroni-text-field>
        <baroni-select label="Plan" value="team"><option value="solo">Solo</option><option value="team">Team</option></baroni-select>
        <baroni-checkbox label="Save this card"></baroni-checkbox>
        <baroni-button type="button" full-width>Pay</baroni-button>
      </div>
    </li>
  </ol>
  <ul class="files">
    <li><a href="${base}llms.txt">llms.txt</a><span>An index of every page and spec</span></li>
    <li><a href="${base}api/components/baroni-button.json">baroni-button.json</a><span>One of ${count} component specs</span></li>
    <li><a href="${base}api/tokens.manifest.json">tokens.manifest.json</a><span>All ${tokenCount} tokens, with their values</span></li>
  </ul>
  <div class="actions"><baroni-button class="soft" variant="secondary" href="${docs('ai-agents')}">Set up your agent</baroni-button></div>
  </div>
</section>

<section id="customize" aria-labelledby="customize-title">
  <div class="frame">
  ${sectionHead('customize-title', 'Fully customizable', 'Make it yours, down to the corners', 'Every component reads tokens, and every token is a CSS variable. Change a few here, then copy the CSS that is styling this page.')}
  <div class="studio">
    <div class="console">
      ${seedPicker('seed-console')}
      ${segmented('Corners', 'radius', 'default', [['sharp', 'Sharp'], ['default', 'Default'], ['round', 'Round']])}
      ${segmented('Density', 'density', 'default', [['compact', 'Compact'], ['default', 'Default'], ['comfortable', 'Roomy']])}
      ${segmented('Theme', 'theme', 'system', [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']])}
      <p class="seed-note" data-seed-note aria-live="polite"></p>
      <div class="console-actions">
        <baroni-button class="soft" type="button" variant="secondary" data-copy-theme>Copy theme CSS</baroni-button>
        <baroni-button class="soft" type="button" variant="ghost" data-reset>Reset</baroni-button>
      </div>
    </div>
    <div class="app" role="group" aria-label="Example app built with Baroni components">
      <baroni-app-header nav-label="Example app">
        <span slot="brand">Acme Billing</span>
        <a href="#customize" aria-current="page">Invoices</a>
        <a href="#customize">Clients</a>
        <baroni-avatar slot="actions" name="Ana Souza" size="sm"></baroni-avatar>
      </baroni-app-header>
      <div class="app-body">
        <div class="app-title">
          <h3>Invoices</h3>
          <baroni-button type="button" icon-start="add" data-new-invoice>New invoice</baroni-button>
        </div>
        <baroni-table id="app-table" caption="Invoices" hide-caption bordered sort-key="date" sort-direction="descending"></baroni-table>
        <div class="app-row">
          <baroni-progress label="Collected in December" value="68" show-value></baroni-progress>
          <baroni-switch label="Send reminders" checked></baroni-switch>
        </div>
      </div>
    </div>
  </div>
  <div class="trace">
    <p>One button color, traced to its source</p>
    <ol>${chain('button.primary.background.default').map((name) => `<li><code>${esc(name)}</code></li>`).join('')}<li><code data-brand-value></code></li></ol>
  </div>
  <div class="actions"><baroni-button class="ink" href="${base}playground/" data-playground-link>Continue in the playground</baroni-button></div>
  </div>
</section>

<section id="themes" aria-labelledby="themes-title">
  <div class="frame">
  ${sectionHead('themes-title', 'Ready-made themes', 'Feels at home on the phone', 'Two optional themes that follow the current look of each system. Download one and add it to the design system: same components, same code, one more CSS file.')}
  <style>${themesCss()}</style>
  <div class="theme-cards">
    ${themeCards(base)}
  </div>
  <div class="cell theme-use">
    <div>
      <h3>Add it, or take it out</h3>
      <p>The system does not load these themes by itself. Put the file in your project and load it after the tokens. Remove that line to go back to the default look.</p>
      <p><a href="${docs('themes')}">How to use the themes</a></p>
    </div>
    ${codeBlock(`import '@neybarao/baroni-tokens/tokens.css';
import './ios-liquid-glass.css'; // optional theme`, 'js')}
  </div>
  <p class="theme-note">Inspired by iOS 27 and by Android 17 with Material 3 Expressive. Baroni is not affiliated with Apple or Google.</p>
  </div>
</section>

<section id="accessibility" aria-labelledby="accessibility-title">
  <div class="frame">
  ${sectionHead('accessibility-title', 'Accessible', 'Contrast is a test, not an opinion', `The target is WCAG AA. ${pairCount} color pairs are checked in light and dark each time the code changes. These five are measured now, with the color you picked.`)}
  <ul class="ratios">
    ${[
      ['Button label', 'color-text-on-brand', 'color-brand-default', 4.5],
      ['Link', 'color-text-link', 'color-background-canvas', 4.5],
      ['Secondary text', 'color-text-secondary', 'color-background-canvas', 4.5],
      ['Error text', 'color-feedback-danger-text', 'color-feedback-danger-subtle', 4.5],
      ['Focus ring', 'color-border-focus', 'color-background-canvas', 3],
    ]
      .map(
        ([label, fg, bg, min]) => `<li data-pair="${fg},${bg}" data-min="${min}"><span class="ratio-chip" aria-hidden="true" style="color:var(--baroni-${fg});background:var(--baroni-${bg})">Aa</span><span>${label}</span><strong data-ratio></strong><small>needs ${min}:1</small></li>`,
      )
      .join('\n    ')}
  </ul>
  </div>
</section>

<section class="closing" aria-labelledby="closing-title">
  <div class="frame">
    <span class="closing-mark" aria-hidden="true">${logo}</span>
    <h2 id="closing-title">Build your next product on it</h2>
    <p class="lead">The docs are open, with live examples of every component. The packages are private for now: get in touch to use Baroni in your product.</p>
    <div class="actions">
      <baroni-button class="ink" size="lg" href="${docs('introduction')}">Read the docs</baroni-button>
      <baroni-button class="soft" size="lg" variant="secondary" href="https://www.neybarao.com/">Get in touch</baroni-button>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="frame">
    <p>Baroni Design System, by <a href="https://www.neybarao.com/">Ney Barão</a></p>
    <p>Icons by <a href="https://www.neybarao.com/baroni-icons/">Baroni Icons</a></p>
  </div>
</footer>

${commandMenu({ base, docPages })}`;
};

/** The whole document. siteUrl is the origin, used for the absolute links that social previews need. */
export const render = ({ base, siteUrl, docPages, assets }) =>
  pageDocument({ base, siteUrl, assets, path: '', title, description, bodyClass: 'landing home', style: themeCss({ tint: LANDING_TINT }), body: body({ base, docPages }) });
