// <baroni-alert> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = (theme = 'light') => `/iframe.html?id=components-alert--overview&viewMode=story&globals=theme:${theme}`;
const color = (page, prop, name) =>
  page.evaluate(([p, n]) => {
    const probe = document.createElement('div');
    probe.style[p] = `var(${n})`;
    document.body.append(probe);
    const v = getComputedStyle(probe)[p];
    probe.remove();
    return v;
  }, [prop, name]);

test.beforeEach(async ({ page }) => {
  await page.goto(overview());
  await page.locator('baroni-alert').first().waitFor();
});

for (const theme of ['light', 'dark']) {
  test(`each variant uses its tokens (${theme})`, async ({ page }) => {
    await page.goto(overview(theme));
    await page.locator('baroni-alert').first().waitFor();
    for (const v of ['neutral', 'info', 'success', 'warning', 'danger']) {
      const s = await page.locator(`baroni-alert[data-variant="${v}"]`).evaluate((el) => {
        const cs = getComputedStyle(el.shadowRoot.querySelector('[part="base"]'));
        return { color: cs.color, background: cs.backgroundColor, border: cs.borderTopColor };
      });
      expect(s.color, `${v} text`).toBe(await color(page, 'color', `--baroni-alert-${v}-text-default`));
      expect(s.background, `${v} background`).toBe(await color(page, 'backgroundColor', `--baroni-alert-${v}-background-default`));
      expect(s.border, `${v} border`).toBe(await color(page, 'borderTopColor', `--baroni-alert-${v}-border-default`));
    }
  });
}

test('heading, message and default icon render; static alerts are not live regions', async ({ page }) => {
  const el = page.locator('baroni-alert[data-variant="danger"]');
  await expect(el).toContainText('Your card was declined');
  const info = await el.evaluate((n) => ({
    heading: n.shadowRoot.querySelector('[part="heading"]').textContent.trim(),
    icon: n.shadowRoot.querySelector('baroni-icon').getAttribute('name'),
    role: n.shadowRoot.querySelector('[part="base"]').getAttribute('role'),
  }));
  expect(info).toEqual({ heading: 'Payment failed', icon: 'error', role: null });
  const plain = await page.locator('baroni-alert[data-plain]').evaluate((n) => n.shadowRoot.querySelector('[part="heading"]').hidden);
  expect(plain).toBe(true);
});

test('the status icon is on the right and the close button on the left in RTL', async ({ page }) => {
  const el = page.locator('baroni-alert[data-dismissible]');
  await el.evaluate((n) => { n.dir = 'rtl'; });
  const g = await el.evaluate((n) => {
    const rect = (part) => n.shadowRoot.querySelector(`[part="${part}"]`).getBoundingClientRect();
    return { icon: rect('icon').left, content: rect('content').toJSON(), close: rect('close').right };
  });
  expect(g.icon).toBeGreaterThan(g.content.right);
  expect(g.close).toBeLessThan(g.content.left);
});

test('actions slot shows its buttons', async ({ page }) => {
  const el = page.locator('baroni-alert[data-actions]');
  await expect(el.getByRole('button', { name: 'Add payment method' })).toBeVisible();
  const hidden = await el.evaluate((n) => n.shadowRoot.querySelector('[part="actions"]').hidden);
  expect(hidden).toBe(false);
});

test('the close button fires baroni-close and hides the alert; preventDefault keeps it', async ({ page }) => {
  const el = page.locator('baroni-alert[data-dismissible]');
  await el.evaluate((n) => {
    window.closes = 0;
    window.keep = true;
    n.addEventListener('baroni-close', (e) => { window.closes++; if (window.keep) e.preventDefault(); });
  });
  const close = el.getByRole('button', { name: 'Dismiss' });
  await close.click();
  await expect(el).toBeVisible();
  await page.evaluate(() => (window.keep = false));
  await close.click();
  await expect(el).toBeHidden();
  expect(await page.evaluate(() => window.closes)).toBe(2);
});

test('an alert added later with live=assertive is exposed as role=alert', async ({ page }) => {
  await page.getByRole('button', { name: 'Show an error' }).click();
  // The role sits on the shadow box and the text is slotted, so check the accessibility tree.
  await expect(page.locator('[data-live-demo]')).toMatchAriaSnapshot(`- alert: Could not save. Check your connection and try again.`);
});
