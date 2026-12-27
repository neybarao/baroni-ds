// Shared by the website tests: every page of the context gets the icon fonts, and any error on a page fails its test.
import { test as base, expect } from '@playwright/test';
import { serveIcons } from '../e2e/fixtures.js';

export const test = base.extend({
  errors: async ({}, use) => use([]),
  context: async ({ context, errors }, use) => {
    await serveIcons(context);
    context.on('weberror', (e) => errors.push(e.error().message));
    context.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && errors.push(m.text()));
    context.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await use(context);
    await context.unrouteAll({ behavior: 'ignoreErrors' });
    expect(errors, 'errors on the page').toEqual([]);
  },
});

export { expect };

/** Opens a page of the site and waits until its components and fonts are ready. */
export async function open(page, path = '') {
  await page.goto(path);
  await ready(page);
}

export const ready = (page) =>
  page.evaluate(async () => {
    const tags = new Set([...document.querySelectorAll(':not(:defined)')].map((n) => n.localName));
    await Promise.all([...tags].map((tag) => customElements.whenDefined(tag)));
    await Promise.all([...document.querySelectorAll('*')].map((n) => n.updateComplete));
    await document.fonts.ready;
    // Some colors fade in when a page opens. Endless animations (spinners) are left alone.
    const finite = document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime !== Infinity && a.timeline === document.timeline);
    await Promise.allSettled(finite.map((a) => a.finished));
  });

/** Saves the visitor's choice of theme before the first page opens. */
export const saveTheme = (context, theme) =>
  context.addInitScript((t) => location.protocol.startsWith('http') && (localStorage.getItem('baroni-docs-theme') ?? localStorage.setItem('baroni-docs-theme', t)), theme);

/**
 * The colors of every visible element, inside components too, as a list of lines.
 * With `press`, clicks that element first and reads the colors two frames later: what the visitor sees right after the click.
 */
export const colors = (page, { press, within = 'body' } = {}) =>
  page.evaluate(
    async ({ press, within }) => {
      if (press) {
        document.querySelector(press).click();
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
      const lines = [];
      const walk = (node, path) => {
        if (!node.checkVisibility()) return;
        const s = getComputedStyle(node);
        lines.push(`${path} text ${s.color} background ${s.backgroundColor} border ${s.borderTopColor} fill ${s.fill}`);
        const count = {};
        for (const child of [...(node.shadowRoot?.children ?? []), ...node.children]) {
          const name = child.localName;
          count[name] = (count[name] ?? 0) + 1;
          walk(child, `${path} > ${name}${count[name]}`);
        }
      };
      walk(document.querySelector(within), within);
      return lines;
    },
    { press, within },
  );

/** Fails with only the elements that differ, not the whole page. */
export function expectSameColors(actual, expected, message) {
  const rest = new Set(expected);
  expect(actual.length, `${message}: elements on the page`).toBe(expected.length);
  expect(actual.filter((line) => !rest.has(line)).slice(0, 10), message).toEqual([]);
}

/** Lightness of what is behind an element (its own background or the first one under it), 0 (black) to 1 (white). */
export const backgroundLightness = (page, selector = 'body') =>
  page.evaluate((sel) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    const clear = (node) => /^(transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(node).backgroundColor);
    let node = document.querySelector(sel);
    while (clear(node) && node.parentElement) node = node.parentElement;
    canvas.fillStyle = getComputedStyle(node).backgroundColor;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
    return (r + g + b) / 765;
  }, selector);

export async function expectLook(page, theme, selector) {
  const lightness = () => backgroundLightness(page, selector);
  if (theme === 'dark') await expect.poll(lightness, 'the page is dark').toBeLessThan(0.3);
  else await expect.poll(lightness, 'the page is light').toBeGreaterThan(0.85);
}
