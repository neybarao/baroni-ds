// Parts shared by the landing page and the playground: document, header, command menu and theme controls.
import { esc } from '../lib/html.js';
import { bootScript, bootStyle, logo } from '../lib/layout.js';

/** Seed colors offered on the page. The first one is the Baroni brand. */
const SEEDS = [
  ['#6855d7', 'Violet'],
  ['#1d5fd1', 'Blue'],
  ['#0f766e', 'Teal'],
  ['#47720f', 'Olive'],
  ['#b83a0a', 'Rust'],
  ['#be185d', 'Raspberry'],
];

export const seedPicker = (name) => `<fieldset class="seeds">
  <legend>Brand color</legend>
  ${SEEDS.map(
    ([hex, label], i) => `<label class="seed" style="--seed:${hex}"><input type="radio" name="${name}" value="${hex}" data-seed${i === 0 ? ' checked' : ''}><span class="sr-only">${label}</span></label>`,
  ).join('')}
  <label class="seed seed-custom"><input type="color" value="#6855d7" data-seed-custom><span>Your own</span></label>
</fieldset>`;

export const segmented = (label, key, value, options) => `<div class="control">
  <span class="control-label" aria-hidden="true">${label}</span>
  <baroni-segmented-control label="${label}" value="${value}" full-width data-control="${key}">
    ${options.map(([v, text]) => `<baroni-segment value="${v}">${text}</baroni-segment>`).join('')}
  </baroni-segmented-control>
</div>`;

const SECTIONS = [
  ['components', 'Components', 'grid'],
  ['ai-ready', 'AI ready', 'ai-agent'],
  ['customize', 'Customize', 'palette'],
  ['themes', 'Themes', 'smartphone'],
  ['accessibility', 'Accessibility', 'accessibility'],
];

/** Links of the header. here: 'landing' or 'playground' (section links then go back to the landing page). */
const links = (base, here) => [
  ...SECTIONS.map(([id, label, icon]) => ({ href: here === 'landing' ? `#${id}` : `${base}#${id}`, label, icon })),
  { href: `${base}playground/`, label: 'Playground', icon: 'settings', current: here === 'playground' },
];

export const siteHeader = ({ base, here = 'landing' }) => {
  const nav = links(base, here);
  return `<baroni-app-header class="top" sticky menu-button nav-label="Site">
  <a slot="brand" class="top-brand" href="${base}">${logo}<span>Baroni</span></a>
  ${nav.map((l) => `<a href="${l.href}"${l.current ? ' aria-current="page"' : ''}>${l.label}</a>`).join('\n  ')}
  <baroni-button slot="actions" variant="ghost" type="button" class="soft" icon-only icon-start="dark-mode" label="Switch between light and dark" data-theme-toggle></baroni-button>
  <baroni-button slot="actions" class="ink" href="${base}introduction/">Docs</baroni-button>
</baroni-app-header>
<baroni-drawer id="top-drawer" label="Site" placement="start">
  <baroni-side-nav label="Site">
    ${nav.map((l) => `<baroni-side-nav-item href="${l.href}" icon="${l.icon}"${l.current ? ' current' : ''}>${l.label}</baroni-side-nav-item>`).join('\n    ')}
  </baroni-side-nav>
</baroni-drawer>`;
};

export const commandMenu = ({ base, docPages, here = 'landing' }) => {
  const docs = (slug) => `${base}${slug}/`;
  return `<baroni-command-menu id="site-commands" shortcut="k" label="Search this site" placeholder="Search the docs">
  <baroni-command-group label="Site">
    ${links(base, here).map((l) => `<baroni-command-item icon="${l.icon}" href="${l.href}">${l.label}</baroni-command-item>`).join('')}
  </baroni-command-group>
  <baroni-command-group label="Docs">
    <baroni-command-item icon="book" href="${docs('introduction')}">Introduction</baroni-command-item>
    <baroni-command-item icon="download" href="${docs('installation')}">Installation</baroni-command-item>
    <baroni-command-item icon="palette" href="${docs('theming')}">Theming guide</baroni-command-item>
    <baroni-command-item icon="download" href="${docs('themes')}">Download a ready-made theme</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Components">
    ${[...new Set(Object.values(docPages))]
      .sort()
      .map((slug) => `<baroni-command-item href="${docs(slug)}">${esc(slug.replace('components/', '').replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()))}</baroni-command-item>`)
      .join('')}
  </baroni-command-group>
</baroni-command-menu>`;
};

/** A full page outside the docs layout. style: theme CSS the page starts with. siteUrl is the origin, for the absolute links that social previews need. */
export const pageDocument = ({ base, siteUrl, assets, path, title, description, bodyClass, body, style = '' }) => {
  const url = `${siteUrl}${base}${path}`;
  return `<!doctype html>
<html lang="en" data-density="default">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${siteUrl}${base}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<script>${bootScript}document.documentElement.dataset.density='default';</script>
${bootStyle}
${assets.css.map((c) => `<link rel="stylesheet" href="${base}${c}">`).join('\n')}
${style && `<style data-theme-css>${style}</style>`}
<script type="module" src="${base}${assets.js}"></script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#content">Skip to content</a>
${body}
</body>
</html>
`;
};
