// <baroni-badge> rendering in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = (theme) => `/iframe.html?id=components-badge--overview&viewMode=story&globals=theme:${theme}`;
const base = (loc) => loc.evaluate((el) => {
  const s = getComputedStyle(el.shadowRoot.querySelector('[part="base"]'));
  return { color: s.color, background: s.backgroundColor, height: el.shadowRoot.querySelector('[part="base"]').getBoundingClientRect().height };
});
const cssVar = (page, name) =>
  page.evaluate((n) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${n})`;
    document.body.append(probe);
    const v = getComputedStyle(probe).color;
    probe.remove();
    return v;
  }, name);

for (const theme of ['light', 'dark']) {
  test(`each variant uses its tokens (${theme})`, async ({ page }) => {
    await page.goto(overview(theme));
    await page.locator('baroni-badge').first().waitFor();
    for (const v of ['neutral', 'brand', 'info', 'success', 'warning', 'danger']) {
      for (const a of ['subtle', 'solid']) {
        const s = await base(page.locator(`baroni-badge[data-variant="${v}"][data-appearance="${a}"]`));
        expect(s.color, `${v} ${a} text`).toBe(await cssVar(page, `--baroni-badge-${v}-text-${a}`));
        // backgroundColor is the same color syntax as `color` on the probe
        const bg = await page.evaluate((n) => {
          const probe = document.createElement('div');
          probe.style.backgroundColor = `var(${n})`;
          document.body.append(probe);
          const c = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return c;
        }, `--baroni-badge-${v}-background-${a}`);
        expect(s.background, `${v} ${a} background`).toBe(bg);
      }
    }
  });
}

test('sizes are 20 and 24px high and the badge is static text', async ({ page }) => {
  await page.goto(overview('light'));
  await page.locator('baroni-badge').first().waitFor();
  expect((await base(page.locator('baroni-badge[data-size="sm"]'))).height).toBe(20);
  expect((await base(page.locator('baroni-badge[data-size="md"]'))).height).toBe(24);
  await expect(page.locator('baroni-badge[data-variant="danger"][data-appearance="solid"]')).toHaveText('Failed');
  const focusable = await page.locator('baroni-badge').first().evaluate((el) => el.shadowRoot.querySelector('[tabindex], button, a') !== null);
  expect(focusable).toBe(false);
});

test('long text is cut with an ellipsis on one line', async ({ page }) => {
  await page.goto(overview('light'));
  const el = page.locator('baroni-badge[data-long]');
  await el.waitFor();
  const r = await el.evaluate((n) => {
    const t = n.shadowRoot.querySelector('.text');
    return { overflow: getComputedStyle(t).textOverflow, clipped: t.scrollWidth > t.clientWidth, h: n.getBoundingClientRect().height };
  });
  expect(r.overflow).toBe('ellipsis');
  expect(r.clipped).toBe(true);
  expect(r.h).toBe(24);
});
