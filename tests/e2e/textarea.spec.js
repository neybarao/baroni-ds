// <baroni-textarea> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-textarea--overview&viewMode=story&globals=theme:light';
const field = (page, state) => page.locator(`baroni-textarea[data-state="${state}"]`);
const partStyle = (loc, part, prop) => loc.evaluate((el, [pt, p]) => getComputedStyle(el.shadowRoot.querySelector(`[part="${pt}"]`))[p], [part, prop]);
const cssVar = (page, name) =>
  page.evaluate((n) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${n})`;
    document.body.append(probe);
    const v = getComputedStyle(probe).color;
    probe.remove();
    return v;
  }, name);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-textarea').first().waitFor();
});

test('the label names the textarea and help text describes it', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Default' });
  await expect(input).toBeVisible();
  expect(await input.evaluate((n) => n.tagName)).toBe('TEXTAREA');
  await expect(input).toHaveAccessibleDescription('Help text');
});

test('typing multiple lines updates the value and fires change', async ({ page }) => {
  const el = field(page, 'default');
  await el.evaluate((n) => {
    window.events = [];
    n.addEventListener('change', () => window.events.push('change'));
  });
  await page.getByRole('textbox', { name: 'Default' }).fill('Line 1\nLine 2');
  await page.keyboard.press('Tab');
  expect(await el.evaluate((n) => n.value)).toBe('Line 1\nLine 2');
  expect(await page.evaluate(() => window.events)).toContain('change');
});

test('focus draws the ring around the field box', async ({ page }) => {
  const el = field(page, 'default');
  await page.getByRole('textbox', { name: 'Default' }).focus();
  expect(await partStyle(el, 'field', 'outlineStyle')).toBe('solid');
  expect(await partStyle(el, 'field', 'outlineColor')).toBe(await cssVar(page, '--baroni-focus-ring-color'));
});

test('error text marks the field invalid, with words and an icon', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Bio' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription('Write at least 10 characters.');
  const el = field(page, 'error');
  expect(await partStyle(el, 'field', 'borderTopColor')).toBe(await cssVar(page, '--baroni-input-color-border-invalid'));
  expect(await el.evaluate((n) => n.checkValidity())).toBe(false);
});

test('required is announced and disabled is not editable', async ({ page }) => {
  await expect(page.getByRole('textbox', { name: 'Required (required)' })).toHaveAttribute('required', '');
  await expect(page.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: 'Read only' })).toHaveAttribute('readonly', '');
});

test('rows sets the height and resize can be turned off', async ({ page }) => {
  const three = await page.locator('baroni-textarea[data-size="md"]').evaluate((el) => el.shadowRoot.querySelector('textarea').getBoundingClientRect().height);
  const six = page.locator('baroni-textarea[data-rows="6"]');
  const sixH = await six.evaluate((el) => el.shadowRoot.querySelector('textarea').getBoundingClientRect().height);
  expect(sixH).toBeGreaterThan(three * 1.8);
  expect(await partStyle(page.locator('baroni-textarea[data-size="md"]'), 'control', 'resize')).toBe('vertical');
  expect(await partStyle(six, 'control', 'resize')).toBe('none');
});

test('works in a form: validation, submit and reset', async ({ page }) => {
  const form = page.locator('form[data-demo]');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('');
  await form.getByRole('textbox', { name: /^Feedback/ }).fill('Great');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('output')).toHaveText('{"feedback":"Great","notes":"None"}');
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(form.getByRole('textbox', { name: /^Feedback/ })).toHaveValue('');
});

test('label, help and error text start at the right edge in RTL', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const aligned = await field(page, 'default').evaluate((el) => {
    const root = el.shadowRoot;
    const right = root.querySelector('[part="field"]').getBoundingClientRect().right;
    return ['label', 'help'].map((part) => {
      const range = document.createRange();
      range.selectNodeContents(root.querySelector(`[part="${part}"]`));
      return Math.abs(range.getBoundingClientRect().right - right);
    });
  });
  for (const distance of aligned) expect(distance).toBeLessThan(2);
  const error = await field(page, 'error').evaluate((el) => {
    const root = el.shadowRoot;
    const icon = root.querySelector('[part="error"] baroni-icon').getBoundingClientRect();
    const span = root.querySelector('[part="error"] span');
    const range = document.createRange();
    range.selectNodeContents(span);
    return {
      iconFromRight: Math.abs(icon.right - root.querySelector('[part="field"]').getBoundingClientRect().right),
      textRight: range.getBoundingClientRect().right,
      spanRight: span.getBoundingClientRect().right,
      iconLeft: icon.left,
    };
  });
  expect(error.iconFromRight).toBeLessThan(2);
  expect(Math.abs(error.textRight - error.spanRight)).toBeLessThan(2);
  expect(error.textRight).toBeLessThanOrEqual(error.iconLeft);
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = field(page, 'default').locator('[part="field"]');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
