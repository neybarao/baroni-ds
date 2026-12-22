// <baroni-popover> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-popover--overview&viewMode=story&globals=theme:light';
const geo = (loc) => loc.evaluate((el) => {
  const p = el.shadowRoot.querySelector('[part="panel"]');
  const r = p.getBoundingClientRect();
  const a = el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect();
  return { open: p.matches(':popover-open'), top: r.top, bottom: r.bottom, left: r.left, right: r.right, cx: r.left + r.width / 2, a: { top: a.top, bottom: a.bottom, left: a.left, right: a.right, cx: a.left + a.width / 2 } };
});

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-popover').first().waitFor();
});

test('clicking the trigger toggles the panel and aria-expanded', async ({ page }) => {
  const pop = page.locator('baroni-popover[data-default]');
  const trigger = page.getByRole('button', { name: 'Filters' });
  await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect.poll(async () => (await geo(pop)).open).toBe(true);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
  await trigger.click();
  await expect.poll(async () => (await geo(pop)).open).toBe(false);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('Escape closes it and returns focus to the trigger', async ({ page }) => {
  const pop = page.locator('baroni-popover[data-default]');
  const trigger = page.getByRole('button', { name: 'Filters' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await geo(pop)).open).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await geo(pop)).open).toBe(false);
  await expect(trigger).toBeFocused();
  expect(await pop.evaluate((el) => el.open)).toBe(false);
});

test('a click outside closes it', async ({ page }) => {
  const pop = page.locator('baroni-popover[data-default]');
  await page.getByRole('button', { name: 'Filters' }).click();
  await expect.poll(async () => (await geo(pop)).open).toBe(true);
  await page.mouse.click(5, 5);
  await expect.poll(async () => (await geo(pop)).open).toBe(false);
});

test('autofocus moves focus into the panel', async ({ page }) => {
  await page.getByRole('button', { name: 'Invite' }).click();
  await expect(page.getByRole('textbox', { name: 'Email' })).toBeFocused();
});

test('placements align to the trigger', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1200 });
  for (const p of ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end']) {
    const pop = page.locator(`baroni-popover[data-placement="${p}"]`);
    await pop.scrollIntoViewIfNeeded();
    await pop.evaluate((el) => el.show());
    const g = await geo(pop);
    expect(g.open, p).toBe(true);
    if (p.startsWith('bottom')) expect(g.top, p).toBeGreaterThanOrEqual(g.a.bottom);
    else expect(g.bottom, p).toBeLessThanOrEqual(g.a.top);
    if (p.endsWith('-start')) expect(Math.abs(g.left - g.a.left), p).toBeLessThan(2);
    else if (p.endsWith('-end')) expect(Math.abs(g.right - g.a.right), p).toBeLessThan(2);
    else expect(Math.abs(g.cx - g.a.cx), p).toBeLessThan(2);
    await pop.evaluate((el) => el.hide());
  }
});

test('bottom-start and bottom-end align to the mirrored edges in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1200 });
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  for (const p of ['bottom-start', 'bottom-end']) {
    const pop = page.locator(`baroni-popover[data-placement="${p}"]`);
    await pop.evaluate((el) => {
      // Leave room on both sides and below for the intended placement.
      el.style.position = 'fixed';
      el.style.insetBlockStart = '25%';
      el.style.insetInlineStart = '50%';
      el.show();
    });
    await expect.poll(async () => (await geo(pop)).open).toBe(true);
    const g = await geo(pop);
    expect(g.top, p).toBeGreaterThanOrEqual(g.a.bottom);
    if (p === 'bottom-start') expect(Math.abs(g.right - g.a.right), p).toBeLessThan(2);
    else expect(Math.abs(g.left - g.a.left), p).toBeLessThan(2);
    await pop.evaluate((el) => el.hide());
  }
});
