// <baroni-breadcrumb> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-breadcrumb--overview&viewMode=story&globals=theme:light';
const trail = (page, id) => page.locator(`baroni-breadcrumb[data-trail="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-breadcrumb').first().waitFor();
});

test('is a named nav landmark with an ordered list of items', async ({ page }) => {
  const t = trail(page, 'default');
  await expect(t).toMatchAriaSnapshot(`
    - navigation "Breadcrumb":
      - list:
        - listitem:
          - link "Home"
        - listitem:
          - link "Projects"
        - listitem:
          - link "Design systems"
        - listitem: Baroni
  `);
});

test('the last item is the current page', async ({ page }) => {
  const t = trail(page, 'default');
  const last = t.locator('baroni-breadcrumb-item').last();
  await expect(last).toHaveAttribute('current', '');
  expect(await last.evaluate((el) => el.shadowRoot.querySelector('[part="link"]').getAttribute('aria-current'))).toBe('page');
  expect(await t.locator('baroni-breadcrumb-item').first().evaluate((el) => el.shadowRoot.querySelector('[part="link"]').hasAttribute('aria-current'))).toBe(false);
});

test('links navigate', async ({ page }) => {
  await trail(page, 'default').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
});

test('the separator is hidden on the first item and decorative', async ({ page }) => {
  const items = trail(page, 'default').locator('baroni-breadcrumb-item');
  const sep = (i) => items.nth(i).evaluate((el) => {
    const s = el.shadowRoot.querySelector('[part="separator"]');
    return { display: getComputedStyle(s).display, hidden: s.getAttribute('aria-hidden') };
  });
  expect((await sep(0)).display).toBe('none');
  const second = await sep(1);
  expect(second.display).not.toBe('none');
  expect(second.hidden).toBe('true');
});

test('the separator mirrors in right-to-left pages', async ({ page }) => {
  const tf = (id) => trail(page, id).locator('baroni-breadcrumb-item').nth(1).evaluate((el) => {
    const icon = el.shadowRoot.querySelector('baroni-icon');
    return getComputedStyle(icon.shadowRoot.querySelector('[part="glyph"]')).transform;
  });
  expect(await tf('default')).toBe('none');
  expect(await tf('rtl')).toBe('matrix(-1, 0, 0, 1, 0, 0)');
});

test('wraps in a narrow container', async ({ page }) => {
  const tops = await trail(page, 'narrow').locator('baroni-breadcrumb-item').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBeGreaterThan(1);
});

test('an icon renders before the first label', async ({ page }) => {
  const name = await trail(page, 'icon').locator('baroni-breadcrumb-item').first().evaluate((el) => el.shadowRoot.querySelector('.icon baroni-icon')?.getAttribute('name'));
  expect(name).toBe('home');
});
