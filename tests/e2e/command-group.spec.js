// <baroni-command-group> in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-command-group--overview&viewMode=story&globals=theme:light';

test('is a group named by its label, holding its options', async ({ page }) => {
  await page.goto(overview);
  const group = page.getByRole('group', { name: 'Navigation' });
  await expect(group).toBeVisible();
  await expect(group.getByRole('option')).toHaveCount(2);
  expect(await page.locator('baroni-command-group').evaluate((el) => el.items.length)).toBe(2);
  expect(await page.locator('baroni-command-group').evaluate((el) => el.shadowRoot.querySelector('[part="label"]').textContent)).toBe('Navigation');
});
