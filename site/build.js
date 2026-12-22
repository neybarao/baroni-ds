// Builds the documentation site into site/dist.
// 1. Vite bundles the client (fonts, tokens.css, the real Baroni components, site.css, page behaviors).
// 2. Every page module in src/pages renders to static HTML that loads that bundle.
// 3. Machine-readable files for agents: llms.txt, component specs and the token manifest.
// Usage: node site/build.js            (base path "/")
//        SITE_BASE=/baroni-ds/ node site/build.js   (GitHub Pages project site)
import { build } from 'vite';
import { mkdir, writeFile, readFile, copyFile, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from './src/nav.js';
import { layout } from './src/lib/layout.js';
import { components, repoRoot } from './src/lib/data.js';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'dist');
const base = process.env.SITE_BASE ?? '/';
const siteUrl = process.env.SITE_URL ?? '';

await rm(outDir, { recursive: true, force: true });

await build({
  configFile: false,
  root: here,
  base,
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: false,
    manifest: true,
    rolldownOptions: { input: join(here, 'src/client/main.js') },
  },
});

const viteManifest = JSON.parse(await readFile(join(outDir, '.vite/manifest.json'), 'utf8'));
const entry = viteManifest['src/client/main.js'];
const assets = { js: entry.file, css: entry.css ?? [] };

/** Collects h2 headings for the "On this page" list. */
const tocOf = (html) => [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2] }));

const rendered = [];
for (const entryPage of pages) {
  const mod = await import(`./src/pages/${entryPage.slug}.js`);
  const page = { ...entryPage, description: mod.description, meta: mod.meta };
  const body = mod.body();
  const html = layout({ page, body, toc: tocOf(body), assets, base });
  const file = join(outDir, entryPage.slug, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  rendered.push({ ...page });
}

// Root: send visitors to the introduction.
const first = `${base}${pages[0].slug}/`;
await writeFile(
  join(outDir, 'index.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Baroni Design System</title><meta http-equiv="refresh" content="0; url=${first}"><link rel="canonical" href="${first}"></head><body><a href="${first}">Baroni Design System documentation</a></body></html>\n`,
);
await writeFile(
  join(outDir, '404.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found | Baroni Design System</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="font-family:system-ui;padding:3rem"><h1>Page not found</h1><p><a href="${first}">Go to the documentation</a></p></body></html>\n`,
);
await copyFile(join(here, 'public/favicon.svg'), join(outDir, 'favicon.svg'));
await copyFile(join(here, 'public/avatar-sample.svg'), join(outDir, 'avatar-sample.svg'));
// The interactive explainer made with Archify (source: src/explainer/). Its agent and feedback buttons are hidden here.
const explainer = await readFile(join(here, 'src/explainer/how-it-works.html'), 'utf8');
await writeFile(
  join(outDir, 'how-it-works/explainer.html'),
  explainer
    .replace(/<title>.*?<\/title>/, '<title>How the Baroni Design System works</title>')
    .replace('</head>', '<style>html body .panel .panel-head button.ask-button.interactive,html body button[aria-controls="explainer-follow-up-list"],.colophon-star-wrap,.colophon-feedback{display:none!important}</style></head>'),
);
await writeFile(join(outDir, '.nojekyll'), '');

// Agent-readable files.
await mkdir(join(outDir, 'api/components'), { recursive: true });
for (const [tag, spec] of Object.entries(components)) {
  const { _path, ...clean } = spec;
  await writeFile(join(outDir, 'api/components', `${tag}.json`), `${JSON.stringify(clean, null, 2)}\n`);
}
await copyFile(join(repoRoot, 'packages/tokens/dist/json/tokens.manifest.json'), join(outDir, 'api/tokens.manifest.json'));
const abs = (p) => `${siteUrl}${base}${p}`;
const llms = [
  '# Baroni Design System',
  '',
  '> Web Components (Lit, Shadow DOM) and design tokens (W3C DTCG, OKLCH, light/dark themes, three densities) for web apps. English only. WCAG AA.',
  '',
  'Rules for agents: https://github.com/neybarao/baroni-ds/blob/main/AGENTS.md',
  '',
  '## Machine-readable specs',
  '',
  `- [Token manifest](${abs('api/tokens.manifest.json')}): every token with CSS variable, tier, type and value per mode`,
  ...Object.keys(components).map((tag) => `- [${tag}](${abs(`api/components/${tag}.json`)}): attributes, slots, parts, events, tokens, accessibility`),
  '',
  ...['Getting started', 'Foundations', 'Components'].flatMap((g) => [
    `## ${g}`,
    '',
    ...rendered.filter((p) => p.group === g).map((p) => `- [${p.title}](${abs(`${p.slug}/`)}): ${p.description.replace(/<[^>]+>/g, '')}`),
    '',
  ]),
].join('\n');
await writeFile(join(outDir, 'llms.txt'), llms);

console.log(`Docs built: ${rendered.length} pages -> site/dist (base ${base})`);
