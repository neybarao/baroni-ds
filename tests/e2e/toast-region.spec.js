// <baroni-toast-region> and toast() in the built Storybook.
import { test, expect } from './fixtures.js';

const story = (placement = 'bottom-end') => `/iframe.html?id=components-toast-region--overview&viewMode=story&globals=theme:light&args=placement:${placement}`;
const regionOpen = (page) => page.locator('baroni-toast-region[data-demo]').evaluate((el) => el.shadowRoot.querySelector('[part="region"]').matches(':popover-open'));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('toast() adds a toast to the region and announces it politely', async ({ page }) => {
  await page.goto(story());
  expect(await regionOpen(page)).toBe(false);
  await page.getByRole('button', { name: 'Saved' }).click();
  const t = page.locator('baroni-toast-region[data-demo] baroni-toast');
  await expect(t).toHaveCount(1);
  expect(await regionOpen(page)).toBe(true);
  await expect(page.getByRole('region', { name: 'Notifications' })).toBeVisible();
  await expect.poll(() => page.locator('baroni-toast-region[data-demo]').evaluate((el) => el.shadowRoot.querySelector('[data-live="polite"]').textContent)).toBe('Changes saved');
});

test('danger toasts are announced assertively', async ({ page }) => {
  await page.goto(story());
  await page.getByRole('button', { name: 'Error' }).click();
  await expect.poll(() => page.locator('baroni-toast-region[data-demo]').evaluate((el) => el.shadowRoot.querySelector('[data-live="assertive"]').textContent)).toBe('Upload failed. Could not upload the file');
});

test('the region hides when the last toast closes', async ({ page }) => {
  await page.goto(story());
  await page.getByRole('button', { name: 'Persistent' }).click();
  const t = page.locator('baroni-toast-region[data-demo] baroni-toast');
  await t.getByRole('button', { name: 'Dismiss' }).click();
  await expect(t).toHaveCount(0);
  await expect.poll(() => regionOpen(page)).toBe(false);
});

test('the action runs and closes the toast', async ({ page }) => {
  await page.goto(story());
  await page.getByRole('button', { name: 'With action' }).click();
  const t = page.locator('baroni-toast-region[data-demo] baroni-toast');
  await t.getByRole('button', { name: 'Undo' }).click();
  await expect(t).toHaveCount(0);
});

test('placements stick to their corner and stack from the edge', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  for (const placement of ['bottom-end', 'top-start', 'top', 'bottom']) {
    await page.goto(story(placement));
    await page.getByRole('button', { name: 'Persistent' }).click();
    await page.getByRole('button', { name: 'Saved' }).click();
    const boxes = await page.locator('baroni-toast-region[data-demo] baroni-toast').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(2);
    const [first, second] = boxes;
    if (placement.startsWith('bottom')) {
      expect(second.top).toBeGreaterThan(first.top); // newest nearest the bottom edge
      expect(800 - second.bottom).toBeLessThan(40);
    } else {
      expect(second.top).toBeLessThan(first.top); // newest nearest the top edge
      expect(second.top).toBeLessThan(40);
    }
    if (placement.endsWith('-end')) expect(1200 - first.right).toBeLessThan(40);
    else if (placement.endsWith('-start')) expect(first.left).toBeLessThan(40);
    else expect(Math.abs((first.left + first.right) / 2 - 600)).toBeLessThan(2);
  }
});

test('toasts appear above an open modal', async ({ page }) => {
  await page.goto(story());
  // The region is already open (below the modal in the top layer) when the modal opens.
  await page.getByRole('button', { name: 'Persistent' }).click();
  await page.getByRole('button', { name: 'Open modal' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  const t = page.locator('baroni-toast-region[data-demo] baroni-toast').last();
  await expect(page.locator('baroni-toast-region[data-demo] baroni-toast')).toHaveCount(2);
  // The page outside the dialog is inert (not hit-testable), so check pixels: a toast under the
  // backdrop would be dimmed, a toast above it keeps its light surface.
  const box = await t.evaluate((el) => {
    const r = el.shadowRoot.querySelector('[part="base"]').getBoundingClientRect();
    return { x: Math.round(r.left + 4), y: Math.round(r.top + r.height / 2), w: 2, h: 2 };
  });
  const png = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
  const bg = await t.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="base"]')).backgroundColor);
  const pixel = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = new OffscreenCanvas(img.width, img.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b };
  }, png.toString('base64'));
  const expected = await page.evaluate((color) => {
    const c = new OffscreenCanvas(1, 1).getContext('2d');
    c.fillStyle = color;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return { r, g, b };
  }, bg);
  const onTop = Math.abs(pixel.r - expected.r) + Math.abs(pixel.g - expected.g) + Math.abs(pixel.b - expected.b) < 12;
  expect(onTop).toBe(true);
});

test('bottom-end sits on the left and bottom-start on the right in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  for (const placement of ['bottom-end', 'bottom-start']) {
    await page.goto(story(placement));
    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await page.getByRole('button', { name: 'Persistent' }).click();
    const toast = page.locator('baroni-toast-region[data-demo] baroni-toast');
    await expect(toast).toBeVisible();
    const { x, y, width, height } = await toast.boundingBox();
    expect(800 - y - height).toBeLessThan(40);
    if (placement === 'bottom-end') expect(x).toBeLessThan(40);
    else expect(1200 - x - width).toBeLessThan(40);
  }
});
