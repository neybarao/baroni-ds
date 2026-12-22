// <baroni-radio> on its own story (full behavior is covered in radio-group.spec.js).
import { test, expect } from './fixtures.js';

test('a radio inside a group is labelled and selectable', async ({ page }) => {
  await page.goto('/iframe.html?id=components-radio--playground&viewMode=story&globals=theme:light');
  const express = page.getByRole('radio', { name: 'Express' });
  await expect(express).not.toBeChecked();
  await page.locator('baroni-radio[value="express"] label').click();
  await expect(express).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Standard' })).not.toBeChecked();
});

test('the radio sits at the inline start of the label, on the right in RTL', async ({ page }) => {
  await page.goto('/iframe.html?id=components-radio--playground&viewMode=story&globals=theme:light');
  const h = page.locator('baroni-radio[value="express"]');
  await h.evaluate((el) => (el.dir = 'rtl'));
  const control = await h.locator('[part="control"]').boundingBox();
  const label = await h.locator('[part="label"]').boundingBox();
  expect(control.x).toBeGreaterThanOrEqual(label.x + label.width);
});
