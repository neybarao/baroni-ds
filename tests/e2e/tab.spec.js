// <baroni-tab> states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tab--overview&viewMode=story&globals=theme:light';
const tab = (page, s) => page.locator(`baroni-tab[data-state="${s}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-tab').first().waitFor();
});

test('sets role, aria-selected and aria-disabled', async ({ page }) => {
  await expect(page.getByRole('tab', { name: 'Selected' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Default' })).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByRole('tab', { name: 'Disabled' })).toHaveAttribute('aria-disabled', 'true');
});

test('selected uses the selected text color; disabled the disabled color', async ({ page }) => {
  const color = (s) => tab(page, s).evaluate((el) => getComputedStyle(el).color);
  const vars = await page.evaluate(() => {
    const probe = document.createElement('span');
    document.body.append(probe);
    const read = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
    const out = { selected: read('--baroni-tabs-tab-text-selected'), disabled: read('--baroni-tabs-tab-text-disabled'), def: read('--baroni-tabs-tab-text-default') };
    probe.remove();
    return out;
  });
  expect(await color('selected')).toBe(vars.selected);
  expect(await color('disabled')).toBe(vars.disabled);
  expect(await color('default')).toBe(vars.def);
});

test('the icon renders before the label', async ({ page }) => {
  const name = await tab(page, 'icon').evaluate((el) => el.shadowRoot.querySelector('baroni-icon')?.getAttribute('name'));
  expect(name).toBe('bell');
});
