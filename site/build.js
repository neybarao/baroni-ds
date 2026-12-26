// Builds the documentation site into site/dist.
// 1. Vite bundles the client (fonts, tokens.css, the real Baroni components, site.css, page behaviors).
// 2. Every page module in src/pages renders to static HTML that loads that bundle.
// 3. The landing page (src/landing/page.js) goes to the root and the playground to /playground/.
// 4. Machine-readable files for agents: llms.txt, component specs and the token manifest.
// Usage: node site/build.js            (base path "/")
//        SITE_BASE=/baroni-ds/ node site/build.js   (GitHub Pages project site)
import { build } from 'vite';
import { mkdir, writeFile, readFile, copyFile, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from './src/nav.js';
import { layout } from './src/lib/layout.js';
import { render as renderLanding } from './src/landing/page.js';
import { render as renderPlayground } from './src/playground/page.js';
import { STYLES } from './src/landing/styles.js';
import { DEFAULTS, designMd, themeCss, withStyle } from './src/landing/theme.js';
import { components, motion, repoRoot } from './src/lib/data.js';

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
    rolldownOptions: { input: [join(here, 'src/client/main.js'), join(here, 'src/client/landing.js'), join(here, 'src/client/playground.js')] },
  },
});

const viteManifest = JSON.parse(await readFile(join(outDir, '.vite/manifest.json'), 'utf8'));
/** An entry's script and every stylesheet it needs, including those of the chunks it shares (dependencies first). */
const assetsOf = (key) => {
  const cssOf = (k, seen = new Set()) => {
    if (seen.has(k)) return [];
    seen.add(k);
    const chunk = viteManifest[k];
    return [...(chunk.imports ?? []).flatMap((i) => cssOf(i, seen)), ...(chunk.css ?? [])];
  };
  return { js: viteManifest[key].file, css: [...new Set(cssOf(key))] };
};
const assets = assetsOf('src/client/main.js');

/** Collects h2 headings for the "On this page" list. */
const tocOf = (html) => [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2] }));

const rendered = [];
const docPages = {}; // component tag -> slug of the page with its API reference
for (const entryPage of pages) {
  const mod = await import(`./src/pages/${entryPage.slug}.js`);
  const page = { ...entryPage, description: mod.description, meta: mod.meta };
  const body = mod.body();
  for (const [, tag] of body.matchAll(/id="(baroni-[a-z-]+)-attributes"/g)) docPages[tag] ??= entryPage.slug;
  const html = layout({ page, body, toc: tocOf(body), assets, base });
  const file = join(outDir, entryPage.slug, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  rendered.push({ ...page });
}

// Root: the landing page.
const first = `${base}${pages[0].slug}/`;
await writeFile(join(outDir, 'index.html'), renderLanding({ base, siteUrl, docPages, assets: assetsOf('src/client/landing.js') }));
await mkdir(join(outDir, 'playground'), { recursive: true });
await writeFile(join(outDir, 'playground/index.html'), renderPlayground({ base, siteUrl, docPages, assets: assetsOf('src/client/playground.js') }));
await writeFile(
  join(outDir, '404.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found | Baroni Design System</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="font-family:system-ui;padding:3rem"><h1>Page not found</h1><p><a href="${first}">Go to the documentation</a></p></body></html>\n`,
);
await copyFile(join(here, 'public/favicon.svg'), join(outDir, 'favicon.svg'));
await copyFile(join(here, 'public/og.png'), join(outDir, 'og.png'));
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

// The ready-made themes, as files.
await mkdir(join(outDir, 'themes'), { recursive: true });
for (const [key, { file, label }] of Object.entries(STYLES)) {
  const theme = withStyle(DEFAULTS, key);
  await writeFile(join(outDir, 'themes', `${file}.css`), `/* Optional theme for the Baroni Design System. Load it after tokens.css; remove it to go back to the default look.\n   Guide: ${siteUrl}${base}themes/ */\n${themeCss(theme)}`);
  await writeFile(join(outDir, 'themes', `${file}.design.md`), designMd(theme, label));
}

// Agent-readable files.
await mkdir(join(outDir, 'api/components'), { recursive: true });
for (const [tag, spec] of Object.entries(components)) {
  const { _path, ...clean } = spec;
  await writeFile(join(outDir, 'api/components', `${tag}.json`), `${JSON.stringify(clean, null, 2)}\n`);
}
await copyFile(join(repoRoot, 'packages/tokens/dist/json/tokens.manifest.json'), join(outDir, 'api/tokens.manifest.json'));
await writeFile(join(outDir, 'api/motion.json'), `${JSON.stringify(motion, null, 2)}\n`);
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
  `- [Ready-made animations](${abs('api/motion.json')}): ${motion.summary}`,
  ...Object.keys(components).map((tag) => `- [${tag}](${abs(`api/components/${tag}.json`)}): attributes, slots, parts, events, tokens, accessibility`),
  '',
  '## Ready-made themes',
  '',
  'Optional and not part of the packages: download one CSS file and load it after tokens.css.',
  '',
  ...Object.values(STYLES).map((s) => `- [${s.label}](${abs(`themes/${s.file}.design.md`)}): ${s.summary} CSS: ${abs(`themes/${s.file}.css`)}`),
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
