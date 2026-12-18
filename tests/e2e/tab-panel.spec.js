// <baroni-tab-panel> in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-tab-panel--overview&viewMode=story&globals=theme:light';

test('only the active panel is shown, as a focusable tabpanel', async ({ page }) => {
  await page.goto(overview);
  const active = page.locator('baroni-tab-panel[data-panel="active"]');
  const hidden = page.locator('baroni-tab-panel[data-panel="hidden"]');
  await expect(active).toBeVisible();
  await expect(hidden).toBeHidden();
  await expect(active).toHaveAttribute('role', 'tabpanel');
  await expect(active).toHaveAttribute('tabindex', '0');
});
