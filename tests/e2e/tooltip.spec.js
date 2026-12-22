// <baroni-tooltip> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tooltip--overview&viewMode=story&globals=theme:light';
const bubble = (loc) => loc.evaluate((el) => {
  const pop = el.shadowRoot.querySelector('[part="tooltip"]');
  const r = pop.getBoundingClientRect();
  const a = el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect();
  return { open: pop.matches(':popover-open'), top: r.top, bottom: r.bottom, left: r.left, right: r.right, cx: r.left + r.width / 2, cy: r.top + r.height / 2, a: { top: a.top, bottom: a.bottom, left: a.left, right: a.right, cx: a.left + a.width / 2, cy: a.top + a.height / 2 } };
});

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-tooltip').first().waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no show delay or fade, so checks are immediate
});

test('keyboard focus opens it, Escape closes it and focus stays on the trigger', async ({ page }) => {
  const tip = page.locator('baroni-tooltip[data-icon]');
  await page.getByRole('button', { name: 'Edit' }).focus();
  await expect.poll(async () => (await bubble(tip)).open).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await bubble(tip)).open).toBe(false);
  await expect(page.getByRole('button', { name: 'Edit' })).toBeFocused();
});

test('hover opens it and moving away closes it', async ({ page }) => {
  const tip = page.locator('baroni-tooltip[data-placement="top"]');
  await tip.hover();
  await expect.poll(async () => (await bubble(tip)).open).toBe(true);
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await bubble(tip)).open).toBe(false);
});

test('each placement sits on its side of the trigger, centered', async ({ page }) => {
  for (const p of ['top', 'bottom', 'start', 'end']) {
    const tip = page.locator(`baroni-tooltip[data-placement="${p}"]`);
    await tip.evaluate((el) => el.show());
    const b = await bubble(tip);
    expect(b.open, p).toBe(true);
    if (p === 'top') { expect(b.bottom).toBeLessThanOrEqual(b.a.top); expect(Math.abs(b.cx - b.a.cx)).toBeLessThan(2); }
    if (p === 'bottom') { expect(b.top).toBeGreaterThanOrEqual(b.a.bottom); expect(Math.abs(b.cx - b.a.cx)).toBeLessThan(2); }
    if (p === 'start') { expect(b.right).toBeLessThanOrEqual(b.a.left); expect(Math.abs(b.cy - b.a.cy)).toBeLessThan(2); }
    if (p === 'end') { expect(b.left).toBeGreaterThanOrEqual(b.a.right); expect(Math.abs(b.cy - b.a.cy)).toBeLessThan(2); }
    await tip.evaluate((el) => el.hide());
  }
});

test('start and end are mirrored in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1200 });
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  for (const p of ['start', 'end']) {
    const tip = page.locator(`baroni-tooltip[data-placement="${p}"]`);
    await tip.evaluate((el) => {
      // Leave room on both sides so the viewport fallback does not affect placement.
      el.style.position = 'fixed';
      el.style.insetBlockStart = '25%';
      el.style.insetInlineStart = '50%';
      el.show();
    });
    const b = await bubble(tip);
    expect(b.open, p).toBe(true);
    if (p === 'start') expect(b.left, p).toBeGreaterThanOrEqual(b.a.right);
    else expect(b.right, p).toBeLessThanOrEqual(b.a.left);
    await tip.evaluate((el) => el.hide());
  }
});

test('it flips below when there is no room above', async ({ page }) => {
  const tip = page.locator('baroni-tooltip[data-placement="top"]');
  await tip.evaluate((el) => {
    el.style.position = 'fixed';
    el.style.insetBlockStart = '0px';
    el.style.insetInlineStart = '50%';
  });
  await tip.evaluate((el) => el.show());
  const b = await bubble(tip);
  expect(b.top).toBeGreaterThanOrEqual(b.a.bottom);
});

test('the tooltip text describes the trigger, also inside baroni-button', async ({ page, browserName }) => {
  // Element reflection (ariaDescribedByElements, Baseline 2025) links the light-DOM text to the focusable control.
  const refs = await page.evaluate(() => {
    const icon = document.querySelector('baroni-tooltip[data-icon] baroni-button').shadowRoot.querySelector('button');
    const native = document.querySelector('baroni-tooltip[data-native] button');
    return { icon: icon.ariaDescribedByElements?.map((e) => e.textContent), native: native.ariaDescribedByElements?.map((e) => e.textContent) };
  });
  expect(refs).toEqual({ icon: ['Edit'], native: ['Visible to everyone in the workspace'] });
  if (browserName === 'chromium') {
    // Playwright's own description matcher does not follow cross-root references, so ask Chrome's accessibility tree.
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const desc = (name) => nodes.find((n) => n.role?.value === 'button' && n.name?.value === name)?.description?.value;
    expect(desc('Edit')).toBe('Edit');
    expect(desc('Native button')).toBe('Visible to everyone in the workspace');
  }
  const role = await page.locator('baroni-tooltip[data-icon]').evaluate((el) => el.shadowRoot.querySelector('[part="tooltip"]').getAttribute('role'));
  expect(role).toBe('tooltip');
});

test('uses the inverse colors', async ({ page }) => {
  const tip = page.locator('baroni-tooltip[data-native]');
  await tip.evaluate((el) => el.show());
  const c = await tip.evaluate((el) => {
    const s = getComputedStyle(el.shadowRoot.querySelector('[part="tooltip"]'));
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-color-text-inverse)';
    probe.style.backgroundColor = 'var(--baroni-color-background-inverse)';
    document.body.append(probe);
    const p = getComputedStyle(probe);
    const out = { color: s.color, bg: s.backgroundColor, want: p.color, wantBg: p.backgroundColor };
    probe.remove();
    return out;
  });
  expect(c.color).toBe(c.want);
  expect(c.bg).toBe(c.wantBg);
});
