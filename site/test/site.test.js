// Keeps the docs website in step with the system: every page in the nav exists and renders,
// and every component has a page that shows its API from component.json.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pages } from '../src/nav.js';
import { components, repoRoot } from '../src/lib/data.js';

const pageFile = (slug) => join(repoRoot, 'site/src/pages', `${slug}.js`);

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
