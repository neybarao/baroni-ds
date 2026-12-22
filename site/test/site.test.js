// Keeps the docs website in step with the system: every page in the nav exists and renders,
// and every component has a page that shows its API from component.json.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pages } from '../src/nav.js';
import { components, repoRoot } from '../src/lib/data.js';

const pageFile = (slug) => join(repoRoot, 'site/src/pages', `${slug}.js`);
import { body as landing } from '../src/landing/page.js';
import { DEFAULT_SEED, paletteFor, themeCss } from '../src/landing/theme.js';
import { wcagContrast } from 'culori';

describe('landing page', () => {
  it('links every component to a docs page', () => {
    const docPages = Object.fromEntries(Object.keys(components).map((tag) => [tag, `components/${tag}`]));
    const html = landing({ base: '/', docPages });
    for (const tag of Object.keys(components)) expect(html).toContain(`href="/components/${tag}/"`);
    expect(html).not.toContain('undefined');
  });

  it('has no theme CSS until something changes', () => {
    expect(themeCss({ seed: DEFAULT_SEED, radius: 'default' })).toBe('');
    expect(themeCss({ seed: DEFAULT_SEED, radius: 'sharp' })).toContain('--baroni-radius-md: 0;');
  });

  it.each([DEFAULT_SEED, '#ffe94d', '#111111', '#ffffff', '#00ff66', '#ff0000', '#7a6cf0'])('keeps text readable for the seed %s', (seed) => {
    const { brand } = paletteFor(seed);
    expect(wcagContrast('#ffffff', brand[600].hex)).toBeGreaterThanOrEqual(4.5);
    expect(wcagContrast('#ffffff', brand[700].hex)).toBeGreaterThanOrEqual(4.5);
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
