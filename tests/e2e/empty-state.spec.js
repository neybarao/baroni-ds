// <baroni-empty-state> structure in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-empty-state--overview&viewMode=story&globals=theme:light';
const es = (page, name) => page.locator(`baroni-empty-state[data-es="${name}"]`);
const shown = (loc, part) => loc.evaluate((el, p) => getComputedStyle(el.shadowRoot.querySelector(`[part="${p}"]`)).display !== 'none', part);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-empty-state').first().waitFor();
});

test('the heading is a level-3 heading and the actions are buttons', async ({ page }) => {
  const e = es(page, 'first');
  await expect(e.getByRole('heading', { level: 3, name: 'No invoices yet' })).toBeVisible();
  await expect(e.getByRole('button', { name: 'Create invoice' })).toBeVisible();
  await expect(e.getByRole('button', { name: 'Import' })).toBeVisible();
});

test('the icon is decorative', async ({ page }) => {
  const hidden = await es(page, 'first').evaluate((el) => el.shadowRoot.querySelector('[part="icon"]').getAttribute('aria-hidden'));
  expect(hidden).toBe('true');
});

test('parts without content are not drawn', async ({ page }) => {
  const bare = es(page, 'bare');
  expect(await shown(bare, 'icon')).toBe(false);
  expect(await shown(bare, 'body')).toBe(false);
  expect(await shown(bare, 'actions')).toBe(false);
  expect(await shown(es(page, 'search'), 'actions')).toBe(false);
  expect(await shown(es(page, 'search'), 'body')).toBe(true);
});

test('sm is more compact than md', async ({ page }) => {
  const m = (name) =>
    es(page, name).evaluate((el) => {
      const r = el.shadowRoot;
      return { pad: parseFloat(getComputedStyle(r.querySelector('[part="base"]')).paddingTop), box: r.querySelector('[part="icon"]').getBoundingClientRect().width };
    });
  const md = await m('first');
  const sm = await m('search');
  expect(sm.pad).toBeLessThan(md.pad);
  expect(Math.round(md.box)).toBe(64);
  expect(Math.round(sm.box)).toBe(40);
});
