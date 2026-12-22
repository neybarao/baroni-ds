// <baroni-tag> rendering and remove behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tag--overview&viewMode=story&globals=theme:light';
const tag = (page, c) => page.locator(`baroni-tag[data-case="${c}"]`);
const baseStyle = (loc) =>
  loc.evaluate((el) => {
    const b = el.shadowRoot.querySelector('[part="base"]');
    const cs = getComputedStyle(b);
    return { h: b.getBoundingClientRect().height, bg: cs.backgroundColor, color: cs.color, border: cs.borderTopColor };
  });

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await tag(page, 'neutral').waitFor();
});

test('heights follow the control sizes', async ({ page }) => {
  expect(Math.round((await baseStyle(tag(page, 'neutral'))).h)).toBe(32);
  expect(Math.round((await baseStyle(tag(page, 'sm'))).h)).toBe(28);
});

test('brand differs from neutral in fill, text and border', async ({ page }) => {
  const n = await baseStyle(tag(page, 'neutral'));
  const b = await baseStyle(tag(page, 'brand'));
  expect(b.bg).not.toBe(n.bg);
  expect(b.color).not.toBe(n.color);
  expect(b.border).not.toBe(n.border);
});

test('a plain tag is not focusable', async ({ page }) => {
  await page.keyboard.press('Tab');
  const active = await page.evaluate(() => document.activeElement?.closest?.('baroni-tag')?.dataset.case ?? document.activeElement?.tagName);
  expect(active).not.toBe('neutral');
});

test('remove button is named with the tag text and as tall as the tag', async ({ page }) => {
  const list = page.getByRole('list', { name: 'Active filters' });
  await expect(list.getByRole('button', { name: 'Remove Status: open' })).toBeVisible();
  const box = await list.getByRole('button', { name: 'Remove Owner: me' }).boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(24);
  expect(Math.round(box.width)).toBe(Math.round(box.height));
});

test('click fires baroni-remove and the demo moves focus to the next tag', async ({ page }) => {
  const list = page.getByRole('list', { name: 'Active filters' });
  await list.getByRole('button', { name: 'Remove Status: open' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list.getByRole('button', { name: 'Remove Owner: me' })).toBeFocused();
});

test('Delete and Backspace remove; the last removal returns focus to the input', async ({ page }) => {
  const list = page.getByRole('list', { name: 'Active filters' });
  await list.getByRole('button', { name: 'Remove Label: bug' }).focus();
  await page.keyboard.press('Delete');
  await expect(list.getByRole('button', { name: 'Remove Owner: me' })).toBeFocused();
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expect(list.getByRole('listitem')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add filter' })).toBeFocused();
});

test('disabled tag cannot be removed', async ({ page }) => {
  const d = tag(page, 'disabled');
  const fired = await d.evaluate((el) => {
    let n = 0;
    el.addEventListener('baroni-remove', () => n++);
    el.shadowRoot.querySelector('[part="remove"]').click();
    return n;
  });
  expect(fired).toBe(0);
  await expect(d.getByRole('button', { name: 'Remove Archived' })).toBeDisabled();
});

test('the remove button sits at the inline end, on the left in RTL', async ({ page }) => {
  const t = page.getByRole('list', { name: 'Active filters' }).locator('baroni-tag').filter({ hasText: 'Status: open' });
  await t.evaluate((el) => (el.dir = 'rtl'));
  const label = await t.locator('[part="label"]').boundingBox();
  const remove = await t.getByRole('button', { name: 'Remove Status: open' }).boundingBox();
  expect(remove.x + remove.width).toBeLessThanOrEqual(label.x);
});
