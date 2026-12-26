// The playground: build a theme, see it on real components, take it away as CSS or design.md.
import { esc } from '../lib/html.js';
import { commandMenu, pageDocument, seedPicker, segmented, siteHeader } from '../landing/chrome.js';
import { STYLES } from '../landing/styles.js';
import { FONTS } from '../landing/theme.js';

export const title = 'Playground | Baroni Design System';
export const description = 'Build a theme for the Baroni Design System from a brand color or a logo. See it on real components, check its contrast and export it as CSS or design.md.';

const table = `<baroni-table data-invoices caption="Invoices" hide-caption bordered sort-key="date" sort-direction="descending"></baroni-table>`;

/** One preview area. It has its own theme and density, so light and dark can sit side by side. */
const preview = (theme) => `<div class="pane" data-pane="${theme}" data-theme="${theme}" data-density="default" role="group" aria-label="Preview, ${theme} theme">
  <baroni-app-header nav-label="Example app, ${theme}">
    <span slot="brand">Acme Billing</span>
    <a href="#preview" aria-current="page">Invoices</a>
    <a href="#preview">Clients</a>
    <a href="#preview">Reports</a>
    <baroni-avatar slot="actions" name="Ana Souza" size="sm"></baroni-avatar>
  </baroni-app-header>
  <div class="pane-body">
    <div class="pane-title">
      <h3>Invoices</h3>
      <baroni-dropdown-menu placement="bottom-end">
        <baroni-button slot="trigger" type="button" variant="secondary" icon-end="chevron-down">Export</baroni-button>
        <baroni-menu-item icon="document">PDF</baroni-menu-item>
        <baroni-menu-item icon="grid">Spreadsheet</baroni-menu-item>
        <baroni-menu-item icon="mail">Send by email</baroni-menu-item>
      </baroni-dropdown-menu>
      <baroni-button type="button" icon-start="add">New invoice</baroni-button>
    </div>
    <baroni-alert variant="warning" heading="One invoice is overdue">Initech has not paid INV-1044.</baroni-alert>
    ${table}
    <div class="pane-columns">
      <baroni-card heading="Send a reminder" heading-level="4">
        <div class="stack">
          <baroni-text-field label="Client email" type="email" icon-start="mail" placeholder="name@company.com"></baroni-text-field>
          <baroni-select label="Tone" value="friendly">
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
          </baroni-select>
          <baroni-checkbox label="Attach the invoice" checked></baroni-checkbox>
        </div>
        <baroni-button slot="footer" type="button">Send</baroni-button>
        <baroni-button slot="footer" type="button" variant="ghost">Cancel</baroni-button>
      </baroni-card>
      <baroni-card variant="elevated" heading="December" heading-level="4">
        <div class="stack">
          <baroni-progress label="Collected" value="68" show-value></baroni-progress>
          <baroni-slider label="Monthly goal" min="0" max="100" value="80" show-value></baroni-slider>
          <baroni-switch label="Weekly summary" checked></baroni-switch>
          <div class="tags"><baroni-tag variant="brand">Q4</baroni-tag><baroni-tag>Retainers</baroni-tag><baroni-badge variant="success" icon="check-circle">On track</baroni-badge></div>
        </div>
      </baroni-card>
    </div>
    <div class="pane-buttons">
      ${['primary', 'secondary', 'tertiary', 'ghost', 'link'].map((v) => `<baroni-button type="button" variant="${v}">${v[0].toUpperCase()}${v.slice(1)}</baroni-button>`).join('')}
    </div>
  </div>
</div>`;

export const body = ({ base, docPages }) => `
${siteHeader({ base, here: 'playground' })}

<main id="content" class="bench">
  <div class="tools">
    <header>
      <h1>Playground</h1>
      <p>Build a theme, then take it with you.</p>
    </header>

    <section aria-labelledby="tools-style">
      <h2 id="tools-style">Style</h2>
      ${segmented('Start from', 'style', 'baroni', [['baroni', 'Baroni'], ['ios-glass', 'iOS glass'], ['android', 'Android']])}
      <p class="seed-note" data-style-note aria-live="polite"></p>
      ${Object.entries(STYLES).map(([key, s]) => `<template data-style-text="${key}">${s.summary} Inspired by ${s.basis}, not affiliated with ${s.owner}. Corners and shadows are part of it.</template>`).join('')}
    </section>

    <section aria-labelledby="tools-color">
      <h2 id="tools-color">Color</h2>
      ${seedPicker('seed')}
      <baroni-text-field label="Color code" value="#6855d7" size="sm" data-seed-text help-text="Hex, rgb() or oklch()."></baroni-text-field>
      <baroni-file-upload label="Start from a logo" accept="image/*" thumbnails button-label="Choose image" drop-label="Drop an image or" help-text="Read in your browser. It is not uploaded." data-logo></baroni-file-upload>
      <div class="found" data-found hidden>
        <p id="found-label">Colors in the image</p>
        <div class="found-colors" role="group" aria-labelledby="found-label"></div>
      </div>
      <baroni-slider label="Tint of the grays" min="0" max="30" value="12" show-value data-tint></baroni-slider>
      <p class="seed-note" data-seed-note aria-live="polite"></p>
    </section>

    <section aria-labelledby="tools-type">
      <h2 id="tools-type">Type</h2>
      <baroni-select label="Font" value="geist" data-font>
        ${Object.entries(FONTS).map(([key, f]) => `<option value="${key}">${esc(f.label)}</option>`).join('')}
      </baroni-select>
    </section>

    <section aria-labelledby="tools-shape">
      <h2 id="tools-shape">Shape and space</h2>
      ${segmented('Corners', 'radius', 'default', [['sharp', 'Sharp'], ['default', 'Default'], ['round', 'Round']])}
      ${segmented('Density', 'density', 'default', [['compact', 'Compact'], ['default', 'Default'], ['comfortable', 'Roomy']])}
      <baroni-switch label="Fully rounded buttons" data-pill></baroni-switch>
      <baroni-switch label="Shadows" checked data-shadows></baroni-switch>
    </section>

    <div class="tools-actions">
      <baroni-button type="button" variant="secondary" class="soft" data-share>Copy link</baroni-button>
      <baroni-button type="button" variant="ghost" class="soft" data-shuffle>Shuffle</baroni-button>
      <baroni-button type="button" variant="ghost" class="soft" data-reset>Reset</baroni-button>
    </div>
  </div>

  <div class="stage">
    <div class="stage-scale" role="img" aria-label="The brand color scale, from step 50 to step 950">
      ${[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((s) => `<div class="scale-col" style="--step:var(--baroni-color-brand-${s});--i:0" data-tone="${s <= 500 ? 'light' : 'dark'}"><span>${s}</span></div>`).join('')}
    </div>
    <baroni-tabs label="Theme" value="preview">
      <baroni-tab panel="preview">Preview</baroni-tab>
      <baroni-tab panel="contrast">Contrast <span data-contrast-count></span></baroni-tab>
      <baroni-tab panel="export">Export</baroni-tab>

      <baroni-tab-panel name="preview" id="preview">
        <div class="stage-bar">
          <h2 class="sr-only">Preview</h2>
          <baroni-segmented-control label="Preview theme" value="light" size="sm" data-control="preview">
            <baroni-segment value="light">Light</baroni-segment>
            <baroni-segment value="dark">Dark</baroni-segment>
            <baroni-segment value="both">Both</baroni-segment>
          </baroni-segmented-control>
        </div>
        <div class="panes" data-show="light">
          ${preview('light')}
          ${preview('dark')}
        </div>
      </baroni-tab-panel>

      <baroni-tab-panel name="contrast">
        <h2 data-contrast-title></h2>
        <p class="stage-lead">These are the pairs the system's own tests check: 4.5:1 for text, 3:1 for borders and focus rings. The closest to the limit come first.</p>
        <div class="contrast-wrap" tabindex="0" role="region" aria-label="Contrast of every color pair">
          <table class="pairs">
            <thead><tr><th scope="col">Pair</th><th scope="col">Theme</th><th scope="col">Needs</th><th scope="col">Has</th></tr></thead>
            <tbody data-contrast-rows></tbody>
          </table>
        </div>
      </baroni-tab-panel>

      <baroni-tab-panel name="export">
        <h2>Export</h2>
        <p class="stage-lead">The CSS restyles the system. The design.md adds the rules in words, so a teammate or an AI agent can build new screens that match.</p>
        <baroni-text-field label="Theme name" value="My brand" data-name maxlength="60"></baroni-text-field>
        ${[['css', 'theme.css'], ['md', 'design.md']]
          .map(
            ([key, file]) => `<div class="code-block export-block">
          <div class="code-block-bar"><h3 class="code-block-lang">${file}</h3>
            <span><button class="copy-button" type="button" aria-label="Copy ${file}">Copy</button><button class="copy-button" type="button" data-download="${key}" aria-label="Download ${file}">Download</button></span>
          </div>
          <pre tabindex="0"><code data-output="${key}"></code></pre>
        </div>`,
          )
          .join('\n        ')}
      </baroni-tab-panel>
    </baroni-tabs>
  </div>
</main>

${commandMenu({ base, docPages, here: 'playground' })}`;

export const render = ({ base, siteUrl, docPages, assets }) =>
  pageDocument({ base, siteUrl, assets, path: 'playground/', title, description, bodyClass: 'landing playground', body: body({ base, docPages }) });
