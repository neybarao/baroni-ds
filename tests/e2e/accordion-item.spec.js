// <baroni-accordion-item> semantics and states in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-accordion-item--overview&viewMode=story&globals=theme:light';
const item = (page, name) => page.locator(`baroni-accordion-item[data-item="${name}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-accordion-item').first().waitFor();
});

test('heading wraps a button that controls a labelled region', async ({ page }) => {
  await expect(item(page, 'closed').getByRole('heading', { level: 3, name: 'Closed' })).toBeVisible();
  await expect(item(page, 'level').getByRole('heading', { level: 2, name: 'Level 2 heading' })).toBeVisible();
  const open = item(page, 'open');
  await expect(open.getByRole('button', { name: 'Open' })).toHaveAttribute('aria-expanded', 'true');
  await expect(open.getByRole('region', { name: 'Open' })).toBeVisible();
  await expect(item(page, 'closed').getByRole('region', { name: 'Closed' })).toBeHidden();
});

test('the chevron turns when open and the divider follows the tokens', async ({ page }) => {
  const rot = (name) => item(page, name).evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('[part="icon"]')).transform);
  expect(await rot('closed')).toBe('none');
  expect(await rot('open')).not.toBe('none');
  const s = await item(page, 'closed').evaluate((el) => {
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-accordion-border-default)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.remove();
    return { got: getComputedStyle(el).borderBottomColor, want };
  });
  expect(s.got).toBe(s.want);
});

test('disabled uses the disabled text color', async ({ page }) => {
  const s = await item(page, 'disabled').evaluate((el) => {
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-accordion-trigger-text-disabled)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.remove();
    return { got: getComputedStyle(el.shadowRoot.querySelector('[part="trigger"]')).color, want };
  });
  expect(s.got).toBe(s.want);
});
