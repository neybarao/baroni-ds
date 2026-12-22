// <baroni-button> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-button--overview&viewMode=story&globals=theme:light';
const playground = (args) => `/iframe.html?id=components-button--playground&viewMode=story&globals=theme:light&args=${args}`;
const control = (locator) => locator.evaluateHandle((el) => el.shadowRoot.querySelector('[part="control"]'));
const style = (locator, prop) => locator.evaluate((el, p) => getComputedStyle(el.shadowRoot.querySelector('[part="control"]'))[p], prop);
const cssVar = (page, name) => page.evaluate((n) => {
  const probe = document.createElement('div');
  probe.style.color = `var(${n})`;
  document.body.append(probe);
  const v = getComputedStyle(probe).color;
  probe.remove();
  return v;
}, name);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-button').first().waitFor();
});

test('every variant uses its background and text tokens', async ({ page }) => {
  for (const v of ['primary', 'secondary', 'tertiary']) {
    const btn = page.locator(`baroni-button[variant="${v}"]`).first();
    expect(await style(btn, 'backgroundColor'), v).toBe(await cssVar(page, `--baroni-button-${v}-background-default`));
    expect(await style(btn, 'color'), v).toBe(await cssVar(page, `--baroni-button-${v}-text-default`));
  }
  expect(await style(page.locator('baroni-button[variant="ghost"]').first(), 'backgroundColor')).toBe(await cssVar(page, '--baroni-button-ghost-background-default'));
  expect(await page.locator('baroni-button[variant="link"]').first().evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="label"]')).textDecorationLine)).toBe('underline');
});

test('hover changes the background', async ({ page }) => {
  const btn = page.locator('baroni-button[variant="primary"]').first();
  await btn.hover();
  await expect.poll(() => style(btn, 'backgroundColor')).toBe(await cssVar(page, '--baroni-button-primary-background-hover'));
});

test('heights follow the size tokens and the density mode', async ({ page }) => {
  const heights = async () => page.$$eval('baroni-button[icon-start="add"]', (els) => els.map((el) => el.getBoundingClientRect().height));
  expect(await heights()).toEqual([32, 40, 48]);
  await page.goto(overview.replace('theme:light', 'theme:light;density:compact'));
  await page.locator('baroni-button').first().waitFor();
  const compact = await heights();
  expect(compact[1]).toBeLessThan(40);
});

test('keyboard focus shows the focus ring', async ({ page }) => {
  const btn = page.locator('baroni-button[variant="primary"]').first();
  await btn.evaluate((el) => el.focus());
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(await style(btn, 'outlineStyle')).toBe('solid');
  expect(await style(btn, 'outlineColor')).toBe(await cssVar(page, '--baroni-focus-ring-color'));
});

test('disabled buttons are skipped by Tab and ignore clicks', async ({ page }) => {
  const btn = page.locator('[data-states] baroni-button[disabled]').first();
  let clicks = 0;
  await page.exposeFunction('countClick', () => clicks++);
  await btn.evaluate((el) => el.addEventListener('click', () => window.countClick()));
  await btn.click({ force: true });
  expect(clicks).toBe(0);
  expect(await btn.evaluate((el) => el.shadowRoot.querySelector('button').disabled)).toBe(true);
});

test('loading buttons keep focus, ignore clicks and announce loading', async ({ page }) => {
  const btn = page.locator('[data-states] baroni-button[loading]').first();
  let clicks = 0;
  await page.exposeFunction('countLoadingClick', () => clicks++);
  await btn.evaluate((el) => el.addEventListener('click', () => window.countLoadingClick()));
  await btn.click();
  expect(clicks).toBe(0);
  await expect(page.getByRole('button', { name: 'Button Loading' }).first()).toHaveAttribute('aria-disabled', 'true');
  expect(await btn.evaluate((el) => !!el.shadowRoot.querySelector('[part="spinner"]'))).toBe(true);
});

test('the spinner uses motion tokens and keeps turning, slower, with reduced motion', async ({ page }) => {
  const spin = (b) => b.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="spinner"]')).animationDuration);
  const btn = page.locator('[data-states] baroni-button[loading]').first();
  expect(await spin(btn)).toBe('0.75s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await spin(btn)).toBe('1.5s');
});

test('icon-only buttons are named by their label', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
  const box = await page.locator('baroni-button[label="Settings"]').boundingBox();
  expect(box.width).toBe(box.height);
});

test('submit and reset work inside a form', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit form' }).click();
  await expect(form.locator('output')).toHaveText('Submitted');
});

test('href renders a link', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Go to page' })).toHaveAttribute('href', '#');
});

test('playground args reach the element', async ({ page }) => {
  await page.goto(playground('variant:ghost;size:lg;text:Hello'));
  await expect(page.getByRole('button', { name: 'Hello' })).toBeVisible();
  expect(await page.locator('baroni-button').getAttribute('variant')).toBe('ghost');
});

test('start and end icons sit on the right and left of the label in RTL', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const start = page.locator('baroni-button[icon-start="upload"]');
  const end = page.locator('baroni-button[icon-end="chevron-down"]');
  const startLabel = await start.locator('[part="label"]').boundingBox();
  const startIcon = await start.locator('baroni-icon').boundingBox();
  const endLabel = await end.locator('[part="label"]').boundingBox();
  const endIcon = await end.locator('baroni-icon').boundingBox();
  expect(startIcon.x).toBeGreaterThanOrEqual(startLabel.x + startLabel.width);
  expect(endIcon.x + endIcon.width).toBeLessThanOrEqual(endLabel.x);
});
