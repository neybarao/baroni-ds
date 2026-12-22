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

const shown = (loc) =>
  loc.evaluate((el) => [...el.querySelectorAll('baroni-breadcrumb-item')].filter((i) => i.assignedSlot).map((i) => i.textContent.trim()));

test('max-items collapses the middle of a long trail into a menu', async ({ page }) => {
  const t = trail(page, 'collapsed');
  expect(await shown(t)).toEqual(['Home', 'Design systems', 'Components', 'Breadcrumb']);
  const button = t.getByRole('button', { name: 'Show more breadcrumbs' });
  await expect(button).toBeVisible();
  // The hidden items are not rendered (not in the accessibility tree).
  await expect(t.getByRole('link', { name: 'Workspace' })).toHaveCount(0);
  // Order: Home, the menu, then the last items.
  const order = await t.evaluate((el) => {
    const a = el.querySelector('baroni-breadcrumb-item').getBoundingClientRect().left;
    const m = el.shadowRoot.querySelector('[part="more"]').getBoundingClientRect().left;
    const d = [...el.querySelectorAll('baroni-breadcrumb-item')][3].getBoundingClientRect().left;
    return a < m && m < d;
  });
  expect(order).toBe(true);
  await button.click();
  await expect(page.getByRole('menuitem', { name: 'Workspace' })).toBeVisible();
  await expect(page.getByRole('menuitem')).toHaveCount(2);
  await page.getByRole('menuitem', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
});

test('a trail within max-items does not collapse', async ({ page }) => {
  const t = trail(page, 'short-enough');
  expect(await shown(t)).toHaveLength(6);
  await expect(t.getByRole('button')).toHaveCount(0);
});

test('changing max-items expands and collapses again', async ({ page }) => {
  const t = trail(page, 'collapsed');
  await t.evaluate((el) => (el.maxItems = 0));
  await expect.poll(() => shown(t)).toHaveLength(6);
  await t.evaluate((el) => (el.maxItems = 2));
  await expect.poll(() => shown(t)).toEqual(['Home', 'Breadcrumb']);
  await expect(t.getByRole('button', { name: 'Show more breadcrumbs' })).toBeVisible();
});
