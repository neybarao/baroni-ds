// Keeps the docs website in step with the system: every page in the nav exists and renders,
// and every component has a page that shows its API from component.json.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pages } from '../src/nav.js';
import { components, repoRoot, tokens } from '../src/lib/data.js';

const pageFile = (slug) => join(repoRoot, 'site/src/pages', `${slug}.js`);
import { body as landing, render as landingPage } from '../src/landing/page.js';
import { body as playground } from '../src/playground/page.js';
import { dominantColors } from '../src/playground/image-colors.js';
import { STYLES } from '../src/landing/styles.js';
import { contrastReport, DEFAULTS, LANDING_TINT, designMd, fromQuery, paletteFor, themeCss, toHex, toQuery, withStyle } from '../src/landing/theme.js';

describe('landing page', () => {
  it('links every component to a docs page', () => {
    const docPages = Object.fromEntries(Object.keys(components).map((tag) => [tag, `components/${tag}`]));
    const html = landing({ base: '/', docPages });
    for (const tag of Object.keys(components)) expect(html).toContain(`href="/components/${tag}/"`);
    expect(html).not.toContain('undefined');
  });

  it('starts with its own grays, before any script runs', () => {
    const css = themeCss({ tint: LANDING_TINT });
    expect(css).toContain('--baroni-color-neutral-50: oklch(');
    expect(landingPage({ base: '/', siteUrl: '', docPages: {}, assets: { js: 'a.js', css: [] } })).toContain(`<style data-theme-css>${css}</style>`);
  });
});

describe('themes built on the site', () => {
  it('has no CSS until something changes', () => {
    expect(themeCss(DEFAULTS)).toBe('');
    expect(themeCss({ radius: 'sharp' })).toContain('--baroni-radius-md: var(--baroni-dimension-0);');
  });

  it('sets only tokens that exist', () => {
    const known = new Set(tokens.map((t) => t.cssVar));
    const css = themeCss({ seed: '#0f766e', tint: 20, font: 'inter', radius: 'round', pill: true, shadows: false });
    const used = [...css.matchAll(/--baroni-[a-z0-9-]+/g)].map((m) => m[0]);
    expect(used.length).toBeGreaterThan(30);
    expect(used.filter((v) => !known.has(v))).toEqual([]);
  });

  it('measures the default theme like the token tests: every pair passes', () => {
    expect(contrastReport(paletteFor(DEFAULTS.seed)).filter((p) => !p.pass)).toEqual([]);
    expect(paletteFor(DEFAULTS.seed).exact).toBe(true);
  });

  it('keeps every pair readable for any brand color and tint', () => {
    const channel = ['00', '33', '66', '99', 'cc', 'ff'];
    const failing = [];
    for (const r of channel) for (const g of channel) for (const b of channel) for (const tint of [0, 12, 30]) {
      const seed = `#${r}${g}${b}`;
      if (contrastReport(paletteFor(seed, tint)).some((p) => !p.pass)) failing.push(`${seed} tint ${tint}`);
    }
    expect(failing).toEqual([]);
  });

  it('survives a round trip through a shared link, and ignores invalid values', () => {
    const theme = { style: 'baroni', seed: '#0f766e', tint: 0, font: 'serif', radius: 'round', pill: true, shadows: false, density: 'compact' };
    expect(fromQuery(toQuery(theme))).toEqual(theme);
    expect(toQuery(DEFAULTS)).toBe('');
    expect(fromQuery('seed=red;}&font=constructor&radius=__proto__&tint=999&density=x&style=constructor')).toEqual(DEFAULTS);
  });

  it('reads typed colors', () => {
    expect(toHex('1D5FD1')).toBe('#1d5fd1');
    expect(toHex('rgb(29 95 209)')).toBe('#1d5fd1');
    expect(toHex('not a color')).toBe(null);
  });

  it('writes a design.md with the scale and the CSS', () => {
    const md = designMd({ seed: '#0f766e', density: 'compact' }, 'Acme');
    expect(md).toContain('# Acme: design.md');
    expect(md).toContain('| 600 | `#0f766e` |');
    expect(md).toContain('data-density="compact"');
    expect(md).toContain(themeCss({ seed: '#0f766e' }).trim());
  });

  it('finds the brand colors of an image and skips grays and transparent pixels', () => {
    const pixels = (n, ...rgba) => Array.from({ length: n }, () => rgba).flat();
    const data = [...pixels(500, 255, 255, 255, 255), ...pixels(200, 104, 85, 215, 255), ...pixels(60, 240, 120, 20, 255), ...pixels(400, 0, 200, 0, 0), ...pixels(90, 30, 30, 30, 255)];
    expect(dominantColors(data)).toEqual(['#6855d7', '#f07814']);
    expect(dominantColors(pixels(50, 128, 128, 128, 255))).toEqual([]);
  });

  it('renders the playground', () => {
    const html = playground({ base: '/', docPages: {} });
    expect(html).toContain('aria-current="page">Playground');
    expect(html).not.toContain('undefined');
  });
});

describe.each(Object.keys(STYLES))('ready-made theme %s', (style) => {
  const theme = withStyle(DEFAULTS, style);

  it('keeps every pair readable, on glass too, for its own color and any other', () => {
    expect(paletteFor(theme.seed, theme.tint, style).exact).toBe(true);
    const failing = [];
    for (const seed of [theme.seed, '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff', '#ff9900', '#339966', '#808080'])
      for (const tint of [0, 12, 30]) for (const p of contrastReport(paletteFor(seed, tint, style), style)) if (!p.pass) failing.push(`${seed} ${tint} ${p.theme} ${p.foreground} on ${p.background}`);
    expect(failing).toEqual([]);
  });

  it('sets only tokens that exist, and names no other site or font file', () => {
    const known = new Set(tokens.map((t) => t.cssVar));
    const css = themeCss(theme);
    expect([...css.matchAll(/--baroni-[a-z0-9-]+/g)].map((m) => m[0]).filter((v) => !known.has(v))).toEqual([]);
    expect(css).not.toMatch(/undefined|NaN|url\((?!"data:)/);
  });

  it('lays out native lists and tab bars, and the demo app uses both', () => {
    const css = themeCss(theme);
    const page = landingPage({ base: '/', siteUrl: '', docPages: {}, assets: { js: 'a.js', css: [] } });
    const demo = page.slice(page.indexOf(`data-demo="${style}"`)).split('</article>')[0];
    for (const hook of ['baroni-card[data-list]', 'baroni-app-header[data-tab-bar]']) expect(css).toContain(hook);
    expect(demo).toMatch(/<baroni-card data-list/);
    expect(demo).toMatch(/<baroni-app-header data-tab-bar/);
  });

  it('can restyle one area only', () => {
    const css = themeCss(theme, undefined, '[data-demo]');
    expect(css).not.toContain(':root');
    // Every rule sits inside a block of that area.
    let depth = 0;
    const outside = css.replace(/\/\*.*?\*\//gs, '').split(/([{}])/).filter((part) => (part === '{' ? depth++ : part === '}' ? depth-- : depth === 0) && part.trim() && !'{}'.includes(part));
    expect(new Set(outside.map((selector) => selector.trim()))).toEqual(new Set(['[data-demo]']));
  });

  it('keeps a color the visitor chose, has its own corners and survives a link', () => {
    expect(withStyle({ ...DEFAULTS, seed: '#0f766e' }, style).seed).toBe('#0f766e');
    expect(withStyle(theme, 'baroni')).toEqual(DEFAULTS);
    expect(fromQuery(`${toQuery(theme)}&radius=sharp&pill=1`)).toEqual(theme);
    expect(designMd(theme)).toContain(`not made or endorsed by ${STYLES[style].owner}`);
  });
});

describe('docs site', () => {
  it.each(pages.map((p) => p.slug))('page %s exists and renders', async (slug) => {
    expect(existsSync(pageFile(slug))).toBe(true);
    const mod = await import(pageFile(slug));
    expect(typeof mod.description).toBe('string');
    expect(mod.body()).toContain('<h2 id=');
  });

  it.each(Object.keys(components))('%s is documented with its API reference', async (tag) => {
    let found = false;
    for (const p of pages.filter((x) => x.slug.startsWith('components/'))) {
      const html = (await import(pageFile(p.slug))).body();
      if (html.includes(`${tag}-attributes`)) found = true;
    }
    expect(found, `Add a page in site/src/pages/components/ that calls referenceSections('${tag}')`).toBe(true);
  });
});

describe('8pt grid (D134)', () => {
  // Sizes written by hand in the CSS of the site. Font sizes, media queries, blur and offsets inside calc() are not grid sizes.
  it.each(['site.css', 'landing.css', 'playground.css'])('%s uses multiples of 8, or 4 and 2', (file) => {
    const off = readFileSync(join(repoRoot, 'site/src/client', file), 'utf8').split('\n').flatMap((line, i) => {
      const checked = line.replace(/(font-size|font|letter-spacing|text-underline-offset|calc\(|blur\(|@media|@container)[^;{]*/g, '');
      return [...checked.matchAll(/(?<![\w.-])-?(\d*\.?\d+)(rem|px)\b/g)]
        .filter(([, n, unit]) => { const px = n * (unit === 'rem' ? 16 : 1); return ![1, 2, 4].includes(px) && px % 8 !== 0; })
        .map(([size]) => `${file}:${i + 1} ${size}`);
    });
    expect(off).toEqual([]);
  });
});
