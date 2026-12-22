// <baroni-card> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-card--overview&viewMode=story&globals=theme:light';
const card = (page, sel) => page.locator(`baroni-card${sel}`);
const base = (loc) => loc.evaluate((el) => {
  const s = getComputedStyle(el.shadowRoot.querySelector('[part="base"]'));
  return { bg: s.backgroundColor, border: s.borderTopColor, shadow: s.boxShadow };
});

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-card').first().waitFor();
});

test('the heading is a level-3 heading by default', async ({ page }) => {
  await expect(card(page, '[data-variant="outlined"]').getByRole('heading', { level: 3, name: 'Outlined' })).toBeVisible();
});

test('variants change the surface', async ({ page }) => {
  const o = await base(card(page, '[data-variant="outlined"]'));
  const e = await base(card(page, '[data-variant="elevated"]'));
  const f = await base(card(page, '[data-variant="filled"]'));
  expect(o.shadow).toBe('none');
  expect(e.shadow).not.toBe('none');
  expect(new Set([o.bg, e.bg, f.bg]).size).toBeGreaterThan(1);
  expect(f.border).toBe('rgba(0, 0, 0, 0)');
});

test('media reaches the edges; footer is shown', async ({ page }) => {
  const c = card(page, '[data-media]');
  const g = await c.evaluate((el) => {
    const b = el.shadowRoot.querySelector('[part="base"]').getBoundingClientRect();
    const m = el.querySelector('[slot="media"]').getBoundingClientRect();
    return { dl: m.left - b.left, dr: b.right - m.right, footer: getComputedStyle(el.shadowRoot.querySelector('[part="footer"]')).display };
  });
  expect(g.dl).toBeLessThanOrEqual(1);
  expect(g.dr).toBeLessThanOrEqual(1);
  expect(g.footer).not.toBe('none');
});

test('a linked card is named by its heading and clickable anywhere', async ({ page }) => {
  const c = card(page, '[data-link]');
  await expect(c.getByRole('link', { name: 'Components' })).toHaveAttribute('href', '#components');
  await c.scrollIntoViewIfNeeded();
  const box = await c.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 - 4);
  await expect(page).toHaveURL(/#components$/);
});

test('footer buttons in a linked card do not follow the link', async ({ page }) => {
  await card(page, '[data-link]').getByRole('button', { name: 'Bookmark' }).click();
  expect(await page.evaluate(() => window.__footerClicked)).toBe(true);
  await expect(page).not.toHaveURL(/#components$/);
});

test('keyboard focus on the link draws the ring around the card', async ({ page }) => {
  const c = card(page, '[data-link]');
  await c.getByRole('link', { name: 'Components' }).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const outline = await c.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="base"]')).outlineStyle);
  expect(outline).toBe('solid');
});

test('padding sizes grow', async ({ page }) => {
  const pad = (p) => card(page, `[data-padding="${p}"]`).evaluate((el) => parseFloat(getComputedStyle(el.shadowRoot.querySelector('[part="content"]')).paddingTop));
  const [sm, md, lg] = [await pad('sm'), await pad('md'), await pad('lg')];
  expect(sm).toBeLessThan(md);
  expect(md).toBeLessThan(lg);
});
