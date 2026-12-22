// <baroni-avatar> rendering and fallbacks in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-avatar--overview&viewMode=story&globals=theme:light';
const avatar = (page, sel) => page.locator(`baroni-avatar${sel}`);
const shown = (loc) =>
  loc.evaluate((el) => {
    const r = el.shadowRoot;
    return { image: !!r.querySelector('[part="image"]'), initials: r.querySelector('[part="initials"]')?.textContent ?? null, icon: !!r.querySelector('[part="icon"]') };
  });

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-avatar').first().waitFor();
});

test('is one image named by name', async ({ page }) => {
  await expect(avatar(page, '[data-type="image"]').getByRole('img', { name: 'Ana Souza' })).toBeVisible();
  await expect(avatar(page, '[data-type="initials"]').getByRole('img', { name: 'Ana Souza' })).toBeVisible();
});

test('falls back from image to initials to icon', async ({ page }) => {
  expect(await shown(avatar(page, '[data-type="image"]'))).toEqual({ image: true, initials: null, icon: false });
  expect(await shown(avatar(page, '[data-type="initials"]'))).toEqual({ image: false, initials: 'AS', icon: false });
  expect(await shown(avatar(page, '[data-type="icon"]'))).toEqual({ image: false, initials: null, icon: true });
  // A broken src falls back to the initials.
  await expect.poll(() => shown(avatar(page, '[data-type="broken"]'))).toEqual({ image: false, initials: 'BL', icon: false });
});

test('no name or decorative hides it from assistive technology', async ({ page }) => {
  for (const sel of ['[data-type="icon"]', '[data-decorative]']) {
    const hidden = await avatar(page, sel).evaluate((el) => el.shadowRoot.querySelector('[part="base"]').getAttribute('aria-hidden'));
    expect(hidden, sel).toBe('true');
  }
});

test('sizes are 24 to 64px and square has a smaller radius', async ({ page }) => {
  const want = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };
  for (const [s, px] of Object.entries(want)) {
    const box = await avatar(page, `[data-size="${s}"]`).evaluate((el) => el.shadowRoot.querySelector('[part="base"]').getBoundingClientRect());
    expect(Math.round(box.width), s).toBe(px);
    expect(Math.round(box.height), s).toBe(px);
  }
  const radius = (sel) => avatar(page, sel).evaluate((el) => parseFloat(getComputedStyle(el.shadowRoot.querySelector('[part="base"]')).borderTopLeftRadius));
  expect(await radius('[data-shape="square"]')).toBeLessThan(await radius('[data-shape="circle"]'));
});

test('initials follow the avatar tokens', async ({ page }) => {
  const s = await avatar(page, '[data-type="initials"]').evaluate((el) => {
    const c = getComputedStyle(el.shadowRoot.querySelector('[part="base"]'));
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-avatar-text-default)';
    probe.style.backgroundColor = 'var(--baroni-avatar-background-default)';
    document.body.append(probe);
    const p = getComputedStyle(probe);
    const out = { color: c.color, bg: c.backgroundColor, wantColor: p.color, wantBg: p.backgroundColor };
    probe.remove();
    return out;
  });
  expect(s.color).toBe(s.wantColor);
  expect(s.bg).toBe(s.wantBg);
});
