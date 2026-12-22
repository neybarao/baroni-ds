// <baroni-drawer> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-drawer--overview&viewMode=story&globals=theme:light';
const dr = (page, name) => page.locator(`baroni-drawer[data-d="${name}"]`);
const panel = (loc) => loc.evaluate((el) => {
  const r = el.shadowRoot.querySelector('dialog').getBoundingClientRect();
  return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width) };
});
const viewport = (page) => page.evaluate(() => ({ w: document.documentElement.clientWidth, h: window.innerHeight }));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto(overview);
  await page.getByRole('button', { name: 'Filters', exact: true }).waitFor();
});

const openAndSettle = async (page, button, loc) => {
  await page.getByRole('button', { name: button, exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  // Wait for the slide-in to finish.
  await expect.poll(() => loc.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('dialog')).transform)).toBe('none');
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
};

test('end drawer is a named modal dialog at the right edge, full height', async ({ page }) => {
  const d = dr(page, 'filters');
  await openAndSettle(page, 'Filters', d);
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
  expect(await d.evaluate((el) => el.shadowRoot.querySelector('dialog').matches(':modal'))).toBe(true);
  const r = await panel(d);
  const v = await viewport(page);
  expect(r.right).toBeGreaterThanOrEqual(v.w - 1);
  expect(r.top).toBe(0);
  expect(r.bottom).toBeGreaterThanOrEqual(v.h - 1);
  expect(r.width).toBe(400); // 25em at 16px
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
});

test('Escape closes it, unlocks scroll and returns focus to the opener', async ({ page }) => {
  const d = dr(page, 'filters');
  const opener = page.getByRole('button', { name: 'Filters', exact: true });
  await openAndSettle(page, 'Filters', d);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  await expect(opener).toBeFocused();
});

test('start drawer sits at the left edge', async ({ page }) => {
  const d = dr(page, 'start');
  await openAndSettle(page, 'Menu', d);
  expect((await panel(d)).left).toBe(0);
});

test('bottom sheet sits at the bottom, full width', async ({ page }) => {
  const d = dr(page, 'bottom');
  await openAndSettle(page, 'Share', d);
  const r = await panel(d);
  const v = await viewport(page);
  expect(r.left).toBe(0);
  expect(r.bottom).toBeGreaterThanOrEqual(v.h - 1);
  expect(r.top).toBeGreaterThan(0);
});

test('end is on the left in right-to-left pages', async ({ page }) => {
  const d = dr(page, 'rtl');
  await openAndSettle(page, 'Filters (RTL)', d);
  expect((await panel(d)).left).toBe(0);
});

test('size sets the width', async ({ page }) => {
  const d = dr(page, 'size-sm');
  await openAndSettle(page, 'Size sm', d);
  expect((await panel(d)).width).toBe(320);
});

test('the backdrop closes it; footer buttons can close it', async ({ page }) => {
  const d = dr(page, 'filters');
  await openAndSettle(page, 'Filters', d);
  await page.mouse.click(50, 300);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await openAndSettle(page, 'Filters', d);
  await d.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
