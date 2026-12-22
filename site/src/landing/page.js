// The promotional landing page at the root of the site. Same bundle rules as the docs: real components,
// Baroni tokens only, and every number and spec on the page is read from the system's own files.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, codeBlock } from '../lib/html.js';
import { bootScript, logo } from '../lib/layout.js';
import { byName, components, repoRoot, tokens } from '../lib/data.js';

const count = Object.keys(components).length;
const tokenCount = tokens.length.toLocaleString('en');
const pairCount = JSON.parse(readFileSync(join(repoRoot, 'packages/tokens/contrast-pairs.json'), 'utf8')).pairs.length;
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export const title = 'Baroni Design System: change one color, the whole system follows';
export const description = `A design system for the web with ${count} components and ${tokenCount} design tokens. Built on Web Components, so it works in any framework.`;

/** Seed colors offered on the page. The first one is the Baroni brand. */
const SEEDS = [
  ['#6855d7', 'Violet'],
  ['#1d5fd1', 'Blue'],
  ['#0f766e', 'Teal'],
  ['#47720f', 'Olive'],
  ['#b83a0a', 'Rust'],
  ['#be185d', 'Raspberry'],
];

const seedPicker = (name) => `<fieldset class="seeds">
  <legend>Brand color</legend>
  ${SEEDS.map(
    ([hex, label], i) => `<label class="seed" style="--seed:${hex}"><input type="radio" name="${name}" value="${hex}" data-seed${i === 0 ? ' checked' : ''}><span class="sr-only">${label}</span></label>`,
  ).join('')}
  <label class="seed seed-custom"><input type="color" value="#6855d7" data-seed-custom><span>Your own</span></label>
</fieldset>`;

const segmented = (label, key, value, options) => `<div class="control">
  <span class="control-label" aria-hidden="true">${label}</span>
  <baroni-segmented-control label="${label}" value="${value}" full-width data-control="${key}">
    ${options.map(([v, text]) => `<baroni-segment value="${v}">${text}</baroni-segment>`).join('')}
  </baroni-segmented-control>
</div>`;

/** One step of a token's alias chain, read from the manifest. */
const chainStep = (name, tier, note) => {
  const t = byName[name];
  const source = t.modes ? t.modes.light.source : t.source;
  const value = typeof source === 'string' ? source : t.value;
  return `<li class="chain-step">
  <span class="chain-tier">${tier}</span>
  <code class="chain-name">${esc(name)}</code>
  <code class="chain-value"${typeof source === 'string' ? '' : ' data-brand-value'}>${esc(value)}</code>
  <span class="chain-note">${note}</span>
</li>`;
};

/** The start of a real component.json, shortened to what fits on the page. */
const specExcerpt = () => {
  const spec = components['baroni-button'];
  const pick = ({ type, enum: values, default: def }) => ({ type, ...(values && { enum: values }), ...(def && { default: def }) });
  return JSON.stringify(
    {
      name: spec.name,
      summary: spec.summary,
      import: spec.import,
      attributes: { variant: pick(spec.attributes.variant), size: pick(spec.attributes.size) },
      accessibility: spec.accessibility.slice(0, 2),
    },
    null,
    2,
  ).replace(/\[\n\s+("[^\]]*?")\n\s+\]/g, (all, inner) => (inner.length < 120 ? `[${inner.replace(/\n\s+/g, ' ')}]` : all));
};

const LEVELS = [
  ['atom', 'Atoms'],
  ['molecule', 'Molecules'],
  ['organism', 'Organisms'],
];

const NAV = [
  ['#theming', 'Theming', 'palette'],
  ['#components', 'Components', 'grid'],
  ['#tokens', 'Tokens', 'code'],
  ['#agents', 'AI agents', 'ai-agent'],
  ['#accessibility', 'Accessibility', 'accessibility'],
];

/**
 * @param {{ base: string, docPages: Record<string, string> }} options
 *   base: site base path. docPages: docs page slug of every component tag.
 */
export const body = ({ base, docPages }) => {
  const docs = (slug) => `${base}${slug}/`;
  return `
<baroni-app-header class="top" sticky menu-button nav-label="Sections">
  <a slot="brand" class="top-brand" href="${base}">${logo}<span>Baroni</span></a>
  ${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join('\n  ')}
  <baroni-button slot="actions" class="theme-toggle" variant="ghost" type="button" icon-only icon-start="dark-mode" label="Switch between light and dark" data-theme-toggle></baroni-button>
  <baroni-button slot="actions" href="${docs('introduction')}">Docs</baroni-button>
</baroni-app-header>
<baroni-drawer id="top-drawer" label="Sections" placement="start">
  <baroni-side-nav label="Sections">
    ${NAV.map(([href, label, icon]) => `<baroni-side-nav-item href="${href}" icon="${icon}">${label}</baroni-side-nav-item>`).join('\n    ')}
  </baroni-side-nav>
</baroni-drawer>

<main id="content">
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-text">
    <h1 id="hero-title"><span>Change one color.</span> <span>The whole system follows.</span></h1>
    <div class="hero-side">
      <p>Baroni is a design system for the web: ${count} components and ${tokenCount} tokens, in any framework, with light and dark themes and three densities.</p>
      <div class="actions">
        <baroni-button size="lg" href="${docs('introduction')}">Read the docs</baroni-button>
        <baroni-button size="lg" variant="secondary" href="#components">See the components</baroni-button>
      </div>
    </div>
  </div>
  <div class="wrap hero-seed">
    ${seedPicker('seed-hero')}
    <p class="hero-hint">Pick one. This page is built with Baroni, so all of it changes.</p>
  </div>
  <div class="scale-strip" role="img" aria-label="The brand color scale, from step 50 to step 950, generated from the chosen color">
    ${STEPS.map((s, i) => `<div class="scale-col" style="--step:var(--baroni-color-brand-${s});--i:${i}" data-tone="${s <= 500 ? 'light' : 'dark'}"><span>${s}</span></div>`).join('')}
  </div>
</section>

<section class="wrap band" id="theming" aria-labelledby="theming-title">
  <header class="band-head">
    <h2 id="theming-title">Your brand, not a skin on top of ours</h2>
    <p>Every component reads tokens, and every token is a CSS variable. Change a few and copy the result: it is the CSS that is styling this page now.</p>
  </header>
  <div class="studio">
    <div class="console">
      ${seedPicker('seed-console')}
      ${segmented('Corners', 'radius', 'default', [['sharp', 'Sharp'], ['default', 'Default'], ['round', 'Round']])}
      ${segmented('Density', 'density', 'default', [['compact', 'Compact'], ['default', 'Default'], ['comfortable', 'Roomy']])}
      ${segmented('Theme', 'theme', 'system', [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']])}
      <p class="seed-note" data-seed-note aria-live="polite"></p>
      <div class="console-actions">
        <baroni-button type="button" variant="secondary" data-copy-theme>Copy theme CSS</baroni-button>
        <baroni-button type="button" variant="ghost" data-reset>Reset</baroni-button>
      </div>
    </div>
    <div class="app" role="group" aria-label="Example app built with Baroni components">
      <baroni-app-header nav-label="Example app">
        <span slot="brand">Acme Billing</span>
        <a href="#theming" aria-current="page">Invoices</a>
        <a href="#theming">Clients</a>
        <baroni-avatar slot="actions" name="Ana Souza" size="sm"></baroni-avatar>
      </baroni-app-header>
      <div class="app-body">
        <div class="app-main">
          <div class="app-title">
            <h3>Invoices</h3>
            <baroni-button type="button" icon-start="add" data-new-invoice>New invoice</baroni-button>
          </div>
          <baroni-table id="app-table" caption="Invoices" hide-caption bordered sort-key="date" sort-direction="descending"></baroni-table>
        </div>
        <div class="app-side">
          <baroni-card heading="December" heading-level="4">
            <div class="stack">
              <baroni-progress label="Collected" value="68" show-value></baroni-progress>
              <baroni-switch label="Send reminders" checked></baroni-switch>
            </div>
          </baroni-card>
          <baroni-text-field label="Client email" type="email" icon-start="mail" placeholder="name@company.com"></baroni-text-field>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="wrap band" id="components" aria-labelledby="components-title">
  <header class="band-head">
    <h2 id="components-title">${count} components, including the hard ones</h2>
    <p>Buttons are easy. These took longer: try them here, with the mouse or only the keyboard.</p>
  </header>
  <div class="showcase">
    <div class="cell cell-grid">
      <h3><a href="${docs('components/data-grid')}">Data grid</a></h3>
      <p>Sort, select, resize and edit. This one holds 5,000 rows and renders only those in view.</p>
      <baroni-data-grid id="show-grid" caption="Shipments" hide-caption selection="multiple" row-key="id" virtual resizable size="sm"></baroni-data-grid>
    </div>
    <div class="cell cell-command">
      <h3><a href="${docs('components/command-menu')}">Command menu</a></h3>
      <p>Press <kbd>Ctrl</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> anywhere on this page.</p>
      <baroni-button type="button" variant="secondary" icon-start="search" data-open-command>Search this site</baroni-button>
    </div>
    <div class="cell cell-tree">
      <h3><a href="${docs('components/tree')}">Tree</a></h3>
      <baroni-tree label="Project files" selection="single" value="button.ts">
        <baroni-tree-item label="src" icon="folder" expanded>
          <baroni-tree-item label="components" icon="folder" expanded>
            <baroni-tree-item label="button.ts" icon="document"></baroni-tree-item>
            <baroni-tree-item label="card.ts" icon="document"></baroni-tree-item>
          </baroni-tree-item>
          <baroni-tree-item label="index.ts" icon="document"></baroni-tree-item>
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
      <h3><a href="${docs('components/multi-select')}">Rich form fields</a></h3>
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
  <div class="index">
    ${LEVELS.map(([level, label]) => {
      const list = Object.values(components).filter((c) => c.level === level);
      return `<div class="index-level"><h3>${label} <span>${list.length}</span></h3><ul>${list
        .map((c) => `<li><a href="${docs(docPages[c.name])}">${esc(c.name.replace('baroni-', '').replaceAll('-', ' '))}</a></li>`)
        .join('')}</ul></div>`;
    }).join('')}
  </div>
</section>

<section class="wrap band" id="tokens" aria-labelledby="tokens-title">
  <header class="band-head">
    <h2 id="tokens-title">Follow a color from the button back to its source</h2>
    <p>Tokens live in JSON files in the W3C format, in three tiers. One build turns them into CSS variables, and the same files update the Figma variables, so design and code hold the same values.</p>
  </header>
  <div class="chain-wrap">
    <ol class="chain">
      ${chainStep('button.primary.background.default', 'Component', 'What this button uses')}
      ${chainStep('color.brand.default', 'Semantic', 'What the color means')}
      ${chainStep('color.brand.600', 'Primitive', 'Generated from your brand color')}
    </ol>
    <div class="chain-result"><baroni-button size="lg" type="button" icon-start="check-circle">Approve</baroni-button></div>
  </div>
</section>

<section class="agents" id="agents" data-theme="dark" aria-labelledby="agents-title">
  <div class="wrap band agents-grid">
    <header class="band-head">
      <h2 id="agents-title">Your AI agent can read the manual</h2>
      <p>Each component ships with a spec: attributes, slots, events, tokens and accessibility notes. An agent looks up what exists instead of inventing a prop.</p>
      <ul class="files">
        <li><a href="${base}llms.txt">llms.txt</a><span>An index of every page and spec</span></li>
        <li><a href="${base}api/components/baroni-button.json">baroni-button.json</a><span>One of ${count} component specs</span></li>
        <li><a href="${base}api/tokens.manifest.json">tokens.manifest.json</a><span>All ${tokenCount} tokens, with values per theme and density</span></li>
      </ul>
      <baroni-button variant="secondary" href="${docs('ai-agents')}">Set up your agent</baroni-button>
    </header>
    ${codeBlock(specExcerpt(), 'json')}
  </div>
</section>

<section class="wrap band" id="accessibility" aria-labelledby="accessibility-title">
  <header class="band-head">
    <h2 id="accessibility-title">Contrast is a test, not an opinion</h2>
    <p>The target is WCAG AA. ${pairCount} color pairs are checked in both themes each time the code changes, and a pair that falls short fails the build.</p>
  </header>
  <div class="access">
    <div>
      <h3>Measured now, with the color you picked</h3>
      <table class="pairs">
        <thead><tr><th scope="col">Pair</th><th scope="col">Needs</th><th scope="col">Has</th></tr></thead>
        <tbody>
          ${[
            ['Button label', 'color-text-on-brand', 'color-brand-default', 4.5],
            ['Link', 'color-text-link', 'color-background-canvas', 4.5],
            ['Secondary text', 'color-text-secondary', 'color-background-canvas', 4.5],
            ['Error text', 'color-feedback-danger-text', 'color-feedback-danger-subtle', 4.5],
            ['Focus ring', 'color-border-focus', 'color-background-canvas', 3],
          ]
            .map(
              ([label, fg, bg, min]) => `<tr data-pair="${fg},${bg}" data-min="${min}"><th scope="row"><span class="pair-chip" aria-hidden="true" style="color:var(--baroni-${fg});background:var(--baroni-${bg})">Aa</span>${label}</th><td>${min}:1</td><td data-ratio></td></tr>`,
            )
            .join('\n          ')}
        </tbody>
      </table>
    </div>
    <div>
      <h3>Reads in both directions</h3>
      <div class="rtl-demo">
        <baroni-switch label="Right to left" data-rtl-switch></baroni-switch>
        <div class="rtl-stage" data-rtl-stage dir="ltr">
          <baroni-stepper id="rtl-stepper" current="2" label="Checkout progress">
            <baroni-step>Cart</baroni-step>
            <baroni-step>Address</baroni-step>
            <baroni-step>Payment</baroni-step>
          </baroni-stepper>
          <baroni-text-field label="Street" icon-start="home" value="221B Baker Street"></baroni-text-field>
          <baroni-checkbox label="Use as billing address" checked></baroni-checkbox>
        </div>
      </div>
    </div>
  </div>
</section>
</main>

<footer class="closing">
  <div class="wrap closing-grid">
    <h2>Build your next product on it</h2>
    <div class="closing-side">
      <p>The docs are open, with live examples of every component. The packages are private for now: get in touch to use Baroni in your product.</p>
      <div class="actions">
        <baroni-button size="lg" variant="secondary" href="${docs('introduction')}">Read the docs</baroni-button>
        <a class="closing-link" href="https://www.neybarao.com/">Get in touch</a>
      </div>
    </div>
    <p class="closing-meta">Baroni Design System, by <a href="https://www.neybarao.com/">Ney Barão</a>. Icons by <a href="https://www.neybarao.com/baroni-icons/">Baroni Icons</a>.</p>
  </div>
  <div class="closing-mark" aria-hidden="true">${logo}</div>
</footer>

<baroni-command-menu id="site-commands" shortcut="k" label="Search this site" placeholder="Search the docs">
  <baroni-command-group label="This page">
    ${NAV.map(([href, label, icon]) => `<baroni-command-item icon="${icon}" href="${href}">${label}</baroni-command-item>`).join('')}
  </baroni-command-group>
  <baroni-command-group label="Docs">
    <baroni-command-item icon="book" href="${docs('introduction')}">Introduction</baroni-command-item>
    <baroni-command-item icon="download" href="${docs('installation')}">Installation</baroni-command-item>
    <baroni-command-item icon="palette" href="${docs('theming')}">Theming guide</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Components">
    ${[...new Set(Object.values(docPages))]
      .sort()
      .map((slug) => `<baroni-command-item href="${docs(slug)}">${esc(slug.replace('components/', '').replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()))}</baroni-command-item>`)
      .join('')}
  </baroni-command-group>
</baroni-command-menu>`;
};

/** The whole document. siteUrl is the origin, used for the absolute links that social previews need. */
export function render({ base, siteUrl, docPages, assets }) {
  const url = `${siteUrl}${base}`;
  return `<!doctype html>
<html lang="en" data-density="default">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="Baroni Design System">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<script>${bootScript}document.documentElement.dataset.density='default';</script>
${assets.css.map((c) => `<link rel="stylesheet" href="${base}${c}">`).join('\n')}
<script type="module" src="${base}${assets.js}"></script>
</head>
<body class="landing">
<a class="skip-link" href="#content">Skip to content</a>
${body({ base, docPages })}
</body>
</html>
`;
}
