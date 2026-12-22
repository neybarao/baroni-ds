// <baroni-tabs> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tabs--overview&viewMode=story&globals=theme:light';
const tabs = (page, id) => page.locator(`baroni-tabs[data-tabs="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-tabs').first().waitFor();
});

test('roles, names and links follow the tabs pattern', async ({ page }) => {
  const t = tabs(page, 'default');
  await expect(t.getByRole('tablist', { name: 'Settings' })).toBeVisible();
  const general = t.getByRole('tab', { name: 'General' });
  await expect(general).toHaveAttribute('aria-selected', 'true');
  await expect(general).toHaveAttribute('tabindex', '0');
  await expect(t.getByRole('tab', { name: 'Billing' })).toHaveAttribute('tabindex', '-1');
  await expect(t.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-disabled', 'true');
  const panel = t.getByRole('tabpanel', { name: 'General' });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Name, language and time zone.');
  expect(await general.getAttribute('aria-controls')).toBe(await panel.getAttribute('id'));
  await expect(t.getByRole('tabpanel')).toHaveCount(1);
});

test('clicking a tab selects it and fires baroni-change', async ({ page }) => {
  const t = tabs(page, 'default');
  await t.evaluate((el) => el.addEventListener('baroni-change', (e) => { window.__value = e.detail.value; }));
  await t.getByRole('tab', { name: 'Billing' }).click();
  await expect(t).toHaveAttribute('value', 'billing');
  await expect(t.getByRole('tabpanel', { name: 'Billing' })).toBeVisible();
  await expect(t.getByRole('tab', { name: 'Billing' })).toBeFocused();
  expect(await page.evaluate(() => window.__value)).toBe('billing');
});

test('a disabled tab cannot be selected', async ({ page }) => {
  const t = tabs(page, 'default');
  await t.getByRole('tab', { name: 'Security' }).click({ force: true });
  await expect(t).toHaveAttribute('value', 'general');
});

test('arrow keys move and select (auto), skip disabled tabs and wrap; Home and End', async ({ page }) => {
  const t = tabs(page, 'default');
  await t.getByRole('tab', { name: 'General' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(t.getByRole('tab', { name: 'Notifications' })).toBeFocused();
  await expect(t).toHaveAttribute('value', 'notifications');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(t.getByRole('tab', { name: 'Team' })).toBeFocused(); // Security skipped
  await page.keyboard.press('ArrowRight');
  await expect(t.getByRole('tab', { name: 'General' })).toBeFocused(); // wraps
  await page.keyboard.press('ArrowLeft');
  await expect(t.getByRole('tab', { name: 'Team' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(t.getByRole('tab', { name: 'General' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(t).toHaveAttribute('value', 'team');
});

test('Tab moves from the selected tab into its panel', async ({ page }) => {
  const t = tabs(page, 'default');
  await t.getByRole('tab', { name: 'General' }).focus();
  await page.keyboard.press('Tab');
  await expect(t.getByRole('tabpanel', { name: 'General' })).toBeFocused();
});

test('manual activation: arrows move focus, Enter selects', async ({ page }) => {
  const t = tabs(page, 'manual');
  await t.getByRole('tab', { name: 'General' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(t.getByRole('tab', { name: 'Notifications' })).toBeFocused();
  await expect(t).toHaveAttribute('value', 'general');
  await page.keyboard.press('Enter');
  await expect(t).toHaveAttribute('value', 'notifications');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press(' ');
  await expect(t).toHaveAttribute('value', 'billing');
});

test('arrows are mirrored in right-to-left pages', async ({ page }) => {
  const t = tabs(page, 'default');
  await t.evaluate((el) => { el.dir = 'rtl'; });
  await t.getByRole('tab', { name: 'General' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(t.getByRole('tab', { name: 'Notifications' })).toBeFocused();
});

test('value picks the selected tab; the indicator shows under it', async ({ page }) => {
  const t = tabs(page, 'icons');
  await expect(t.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
  const scale = await t.getByRole('tab', { name: 'Profile' }).evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="indicator"]')).transform);
  expect(scale === 'none' || scale === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
});

test('a narrow list scrolls to the focused tab', async ({ page }) => {
  const t = tabs(page, 'narrow');
  await t.getByRole('tab', { name: 'General' }).focus();
  await page.keyboard.press('End');
  const visible = await t.getByRole('tab', { name: 'Team' }).evaluate((el) => {
    const list = el.parentElement.shadowRoot.querySelector('[part="tablist"]').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return r.left >= list.left - 1 && r.right <= list.right + 1;
  });
  expect(visible).toBe(true);
});

test('pill: the selected tab has a fill and a border, no indicator and no divider', async ({ page }) => {
  const t = tabs(page, 'pill');
  const sel = t.getByRole('tab', { name: 'General' });
  const style = await sel.evaluate((el) => ({
    bg: getComputedStyle(el).backgroundColor,
    border: getComputedStyle(el).borderTopColor,
    indicator: getComputedStyle(el.shadowRoot.querySelector('[part="indicator"]')).display,
  }));
  expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
  expect(style.border).not.toBe('rgba(0, 0, 0, 0)');
  expect(style.indicator).toBe('none');
  const other = await t.getByRole('tab', { name: 'Billing' }).evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(other).toBe('rgba(0, 0, 0, 0)');
  const divider = await t.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="tablist"]')).borderBottomStyle);
  expect(divider).toBe('none');
  await t.getByRole('tab', { name: 'Billing' }).click();
  await expect(t.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
});

test('vertical: column beside the panels, aria-orientation, ArrowUp/ArrowDown', async ({ page }) => {
  const t = tabs(page, 'vertical');
  await expect(t.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
  const box = (name) => t.getByRole('tab', { name }).boundingBox();
  const [a, b] = [await box('General'), await box('Notifications')];
  expect(b.y).toBeGreaterThan(a.y);
  expect(Math.round(b.x)).toBe(Math.round(a.x));
  const panel = await t.getByRole('tabpanel').boundingBox();
  expect(panel.x).toBeGreaterThan(a.x + a.width - 1);
  await t.getByRole('tab', { name: 'Notifications' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(t.getByRole('tab', { name: 'Billing' })).toBeFocused();
  await expect(t.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown'); // skips the disabled tab
  await expect(t.getByRole('tab', { name: 'Team' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(t.getByRole('tab', { name: 'Billing' })).toBeFocused();
  // Left and right do nothing in a vertical list.
  await page.keyboard.press('ArrowRight');
  await expect(t.getByRole('tab', { name: 'Billing' })).toBeFocused();
});

test('vertical: the indicator is a bar on the inline-end edge of the selected tab', async ({ page }) => {
  const t = tabs(page, 'vertical');
  const tab = t.getByRole('tab', { name: 'Notifications' });
  const [r, ind] = await tab.evaluate((el) => [el.getBoundingClientRect().toJSON(), el.shadowRoot.querySelector('[part="indicator"]').getBoundingClientRect().toJSON()]);
  expect(Math.round(ind.right)).toBe(Math.round(r.right));
  expect(Math.round(ind.height)).toBe(Math.round(r.height));
  expect(ind.width).toBeLessThan(4);
});
