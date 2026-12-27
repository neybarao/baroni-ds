// Every page of the site opens without errors, fits a phone and only links to things that exist.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, open, expectLook } from './fixtures.js';
import { pages } from '../../site/src/nav.js';

const base = process.env.SITE_BASE ?? '/';
const dist = fileURLToPath(new URL('../../site/dist/', import.meta.url));
const paths = ['', 'playground/', ...pages.map((p) => `${p.slug}/`)];

for (const path of paths) {
  test(`/${path} works in light, dark and on a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    // Values that failed to render. The written text and code samples may name them.
    const text = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((n) => !n.closest('pre, code, p, li, td, script, style') && !n.children.length).map((n) => n.textContent).join('\n'));
    expect(text).not.toMatch(/\bundefined\b|\[object Object\]|\bNaN\b/);
    await expectLook(page, 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectLook(page, 'dark');

    // A common phone, and the narrowest screen WCAG asks for (1.4.10 Reflow).
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `nothing wider than a ${width}px screen`).toBeLessThanOrEqual(width);
      await expect.poll(() => page.evaluate(cutOff), `nothing cut off at the edge of a ${width}px screen`).toEqual([]);
    }
  });
}

/** Visible elements that go past the edge of the screen and cannot be scrolled to, inside components too. */
function cutOff() {
  const parent = (node) => node.assignedSlot ?? node.parentElement ?? node.getRootNode().host;
  const scrolls = (node) => {
    for (let n = node; n; n = parent(n)) if (['auto', 'scroll'].includes(getComputedStyle(n).overflowX)) return true;
    return false;
  };
  const found = [];
  const walk = (node) => {
    if (!node.checkVisibility()) return;
    const { width, height, right } = node.getBoundingClientRect();
    if (width > 2 && height > 2 && right > innerWidth + 1 && getComputedStyle(node).position !== 'fixed' && !scrolls(node)) {
      found.push(`${node.localName}#${node.id} in ${node.getRootNode().host?.localName ?? 'the page'} ends at ${Math.round(right)}px`);
      return;
    }
    [...(node.shadowRoot?.children ?? []), ...node.children].forEach(walk);
  };
  walk(document.body);
  return found;
}

test('every internal link, file and #section exists', async ({}, info) => {
  test.skip(info.project.name !== 'chromium', 'reads the built files, no browser involved');
  const html = new Map();
  const read = (file) => {
    if (!html.has(file)) html.set(file, readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''));
    return html.get(file);
  };
  const broken = [];
  for (const path of paths) {
    // Links inside live examples are made up.
    const page = read(join(dist, path, 'index.html')).replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<div class="example-preview"[\s\S]*?<div class="code-block/g, '');
    for (const [, raw] of page.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const url = new URL(raw.replaceAll('&amp;', '&'), `http://site${base}${path}`);
      if (url.origin !== 'http://site') continue;
      let file = join(dist, decodeURIComponent(url.pathname.slice(base.length)));
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      const id = decodeURIComponent(url.hash.slice(1));
      if (!url.pathname.startsWith(base) || !existsSync(file)) broken.push(`/${path} -> ${raw}`);
      else if (id && !id.includes('=') && file.endsWith('.html') && !read(file).includes(`id="${id}"`)) broken.push(`/${path} -> ${raw} (no such section)`);
    }
  }
  expect([...new Set(broken)]).toEqual([]);
});
