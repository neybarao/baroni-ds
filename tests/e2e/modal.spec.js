// <baroni-modal> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-modal--overview&viewMode=story&globals=theme:light';
const isOpen = (loc) => loc.evaluate((el) => el.shadowRoot.querySelector('dialog').open);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-modal').first().waitFor({ state: 'attached' });
  await page.getByRole('button', { name: 'Delete project' }).waitFor();
});

test('opens as a named modal dialog and locks page scroll', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect.poll(() => isOpen(modal)).toBe(true);
  await expect(page.getByRole('dialog', { name: 'Delete project?' })).toBeVisible();
  expect(await modal.evaluate((el) => el.shadowRoot.querySelector('dialog').matches(':modal'))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  // The page behind is inert: its buttons can't take focus.
  const outside = await page.locator('baroni-button', { hasText: 'Invite people' }).evaluate((el) => {
    el.shadowRoot.querySelector('button').focus();
    return el.matches(':focus-within');
  });
  expect(outside).toBe(false);
});

test('Escape closes it, unlocks scroll and returns focus to the opener', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  const opener = page.getByRole('button', { name: 'Delete project' });
  await opener.click();
  await expect.poll(() => isOpen(modal)).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => isOpen(modal)).toBe(false);
  expect(await modal.evaluate((el) => el.open)).toBe(false);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  await expect(opener).toBeFocused();
});

test('focus stays inside while tabbing', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect.poll(() => isOpen(modal)).toBe(true);
  // Opening focuses the first focusable element (the close button); the page behind is inert.
  for (const key of ['Tab', 'Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    const inside = await modal.evaluate((el) => {
      const a = document.activeElement;
      if (a === el) return true; // focus is in the modal's own shadow tree
      return Boolean(a) && el.contains(a);
    });
    expect(inside).toBe(true);
  }
});

test('the close button and footer actions close it', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect.poll(() => isOpen(modal)).toBe(false);
  await page.getByRole('button', { name: 'Delete project' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => isOpen(modal)).toBe(false);
});

test('a click on the backdrop closes it, but not with static-backdrop', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect.poll(() => isOpen(modal)).toBe(true);
  await page.mouse.click(5, 5);
  await expect.poll(() => isOpen(modal)).toBe(false);

  const form = page.locator('baroni-modal[data-form]');
  await page.getByRole('button', { name: 'Invite people' }).click();
  await expect.poll(() => isOpen(form)).toBe(true);
  await page.mouse.click(5, 5);
  await page.waitForTimeout(100);
  expect(await isOpen(form)).toBe(true);
});

test('a click inside the dialog does not close it', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await page.getByText("This removes the project").click();
  await page.waitForTimeout(100);
  expect(await isOpen(modal)).toBe(true);
});

test('baroni-request-close can keep it open', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await modal.evaluate((el) => el.addEventListener('baroni-request-close', (e) => { window.__source = e.detail.source; e.preventDefault(); }));
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect.poll(() => isOpen(modal)).toBe(true);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  expect(await isOpen(modal)).toBe(true);
  expect(await page.evaluate(() => window.__source)).toBe('escape');
});

test('autofocus moves focus to the first field', async ({ page }) => {
  await page.getByRole('button', { name: 'Invite people' }).click();
  await expect(page.getByRole('textbox', { name: 'Email' })).toBeFocused();
});

test('label names a dialog without heading; hide-close removes the close button', async ({ page }) => {
  await page.getByRole('button', { name: 'Show message' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toHaveCount(0);
});

test('sizes set the maximum width and long content scrolls in the body', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 700 });
  const widths = {};
  for (const s of ['sm', 'md', 'lg']) {
    const m = page.locator(`baroni-modal[data-size="${s}"]`);
    await m.evaluate((el) => el.show());
    await expect.poll(() => isOpen(m)).toBe(true);
    widths[s] = await m.evaluate((el) => el.shadowRoot.querySelector('dialog').getBoundingClientRect().width);
    await m.evaluate((el) => el.hide());
    await expect.poll(() => isOpen(m)).toBe(false);
  }
  expect(widths.sm).toBeLessThan(widths.md);
  expect(widths.md).toBeLessThan(widths.lg);
  expect(Math.round(widths.md)).toBe(35 * 16);

  const long = page.locator('baroni-modal[data-long]');
  await long.evaluate((el) => el.show());
  await expect.poll(() => isOpen(long)).toBe(true);
  const g = await long.evaluate((el) => {
    const d = el.shadowRoot.querySelector('dialog').getBoundingClientRect();
    const b = el.shadowRoot.querySelector('[part="body"]');
    const f = el.shadowRoot.querySelector('[part="footer"]').getBoundingClientRect();
    return { top: d.top, bottom: d.bottom, scrolls: b.scrollHeight > b.clientHeight, footerBottom: f.bottom };
  });
  expect(g.top).toBeGreaterThanOrEqual(0);
  expect(g.bottom).toBeLessThanOrEqual(700);
  expect(g.scrolls).toBe(true);
  expect(g.footerBottom).toBeLessThanOrEqual(g.bottom + 1);
});

test('fits small screens', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const m = page.locator('baroni-modal[data-size="lg"]');
  await m.evaluate((el) => el.show());
  await expect.poll(() => isOpen(m)).toBe(true);
  const r = await m.evaluate((el) => el.shadowRoot.querySelector('dialog').getBoundingClientRect().toJSON());
  expect(r.left).toBeGreaterThan(0);
  expect(r.right).toBeLessThan(360);
});

test('the close button sits at the inline end of the header, on the left in RTL', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const modal = page.locator('baroni-modal[data-confirm]');
  await page.getByRole('button', { name: 'Delete project' }).click();
  const close = await modal.locator('[part="close"]').boundingBox();
  const heading = await modal.locator('[part="heading"]').boundingBox();
  expect(close.x + close.width).toBeLessThanOrEqual(heading.x);
});

test('reopening right after closing keeps it open (the late close event is ignored)', async ({ page }) => {
  const modal = page.locator('baroni-modal[data-confirm]');
  await modal.evaluate(async (el) => {
    el.open = true;
    await el.updateComplete;
    el.open = false;
    await el.updateComplete;
    // Reopen before the close event (queued a task after close()) fires.
    el.open = true;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
  });
  await expect(modal).toHaveAttribute('open', '');
  expect(await isOpen(modal)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
});
