// <baroni-menu-item> rendering in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = (theme) => `/iframe.html?id=components-menu-item--overview&viewMode=story&globals=theme:${theme}`;
const look = (loc) => loc.evaluate((el) => {
  const s = getComputedStyle(el.shadowRoot.querySelector('[part="base"]'));
  return { color: s.color, bg: s.backgroundColor, h: el.getBoundingClientRect().height };
});
const resolve = (page, prop, name) =>
  page.evaluate(([p, n]) => {
    const probe = document.createElement('div');
    probe.style[p] = `var(${n})`;
    document.body.append(probe);
    const v = getComputedStyle(probe)[p];
    probe.remove();
    return v;
  }, [prop, name]);

for (const theme of ['light', 'dark']) {
  test(`states use their tokens (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(overview(theme));
    const item = (s) => page.locator(`baroni-menu-item[data-state="${s}"]`);
    await item('default').waitFor();
    await item('focus').focus();
    expect((await look(item('default'))).color).toBe(await resolve(page, 'color', '--baroni-menu-item-text-default'));
    expect((await look(item('focus'))).bg).toBe(await resolve(page, 'backgroundColor', '--baroni-menu-item-background-hover'));
    expect((await look(item('disabled'))).color).toBe(await resolve(page, 'color', '--baroni-menu-item-text-disabled'));
    expect((await look(item('danger'))).color).toBe(await resolve(page, 'color', '--baroni-menu-item-danger-text-default'));
    await item('danger').focus();
    expect((await look(item('danger'))).bg).toBe(await resolve(page, 'backgroundColor', '--baroni-menu-item-danger-background-hover'));
  });
}

test('items are menuitems, at least 28px high, disabled ones are aria-disabled', async ({ page }) => {
  await page.goto(overview('light'));
  await page.locator('baroni-menu-item').first().waitFor();
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('tabindex', '-1');
  await expect(page.getByRole('menuitem', { name: 'Archive' })).toHaveAttribute('aria-disabled', 'true');
  for (const el of await page.locator('baroni-menu-item').all()) expect((await look(el)).h).toBeGreaterThanOrEqual(28);
});
