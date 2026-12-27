// The playground: styles, light and dark, shared links and export.
import { test, expect, open, saveTheme, colors, expectSameColors, expectLook } from './fixtures.js';

test.use({ colorScheme: 'light' });

const segment = (key, value) => `[data-control="${key}"] baroni-segment[value="${value}"]`;
const panes = (page) => page.locator('.panes');

for (const site of ['light', 'dark']) {
  for (const [style, next] of [['ios-glass', 'android'], ['android', 'baroni'], ['baroni', 'ios-glass']]) {
    test(`${site}: going from ${style} to ${next} keeps the mode and leaves nothing behind`, async ({ page, context }) => {
      await saveTheme(context, site);
      await open(page, `playground/#style=${style}`);
      await expect(page.locator('[data-control="style"]')).toHaveJSProperty('value', style);
      const picked = await colors(page, { press: segment('style', next), within: '.stage' });
      await expectLook(page, site);
      await expect(panes(page)).toHaveAttribute('data-show', site);

      const fresh = await context.newPage();
      await open(fresh, page.url()); // the address holds the whole theme
      await expect(fresh.locator('[data-control="style"]')).toHaveJSProperty('value', next);
      expectSameColors(picked, await colors(fresh, { within: '.stage' }), `colors right after choosing ${next}`);
    });
  }
}

test('the preview follows the site, and keeps its own choice until the site changes', async ({ page }) => {
  await open(page, 'playground/');
  const toggle = page.locator('[data-theme-toggle]');
  await expect(panes(page)).toHaveAttribute('data-show', 'light');
  await toggle.click();
  await expect(panes(page)).toHaveAttribute('data-show', 'dark');

  await page.locator(segment('preview', 'light')).click();
  await page.locator(segment('style', 'android')).click();
  await expect(panes(page)).toHaveAttribute('data-show', 'light');
  await expectLook(page, 'dark');

  await toggle.click();
  await toggle.click();
  await expect(panes(page)).toHaveAttribute('data-show', 'dark');
});

test('"Both" shows light and dark side by side, whatever the site does', async ({ page }) => {
  await open(page, 'playground/');
  await page.locator(segment('preview', 'both')).click();
  for (let i = 0; i < 2; i++) {
    await expect(page.locator('[data-pane="light"]')).toBeVisible();
    await expect(page.locator('[data-pane="dark"]')).toBeVisible();
    await expectLook(page, 'light', '[data-pane="light"]');
    await expectLook(page, 'dark', '[data-pane="dark"]');
    await page.locator('[data-theme-toggle]').click();
  }
});

test('a link brings the same theme back, and Reset clears it', async ({ page, context }) => {
  await open(page, 'playground/');
  await page.locator('[data-seed-text] input').fill('#0f766e');
  await page.locator('[data-seed-text] input').press('Enter');
  await page.locator(segment('radius', 'round')).click();
  await page.locator(segment('density', 'compact')).click();
  await expect(page).toHaveURL(/#.*seed=/);
  const css = await page.locator('[data-output="css"]').textContent();
  expect(css).toContain('--baroni-color-brand-600');

  const shared = await context.newPage();
  await open(shared, page.url());
  await expect(shared.locator('[data-output="css"]')).toHaveText(css, { useInnerText: false });
  await expect(shared.locator('[data-control="radius"]')).toHaveJSProperty('value', 'round');
  await expect(shared.locator('[data-pane="light"]')).toHaveAttribute('data-density', 'compact');

  await shared.locator('[data-reset]').click();
  await expect(shared).toHaveURL(/\/playground\/$/);
  await expect(shared.locator('[data-output="css"]')).toContainText('uses the defaults');
});

test('an invalid color is explained and changes nothing', async ({ page }) => {
  await open(page, 'playground/');
  await page.locator('[data-seed-text] input').fill('not a color');
  await page.locator('[data-seed-text] input').press('Enter');
  await expect(page.locator('[data-seed-text]')).toContainText('This is not a color');
  await expect(page).toHaveURL(/\/playground\/$/);
});

test('contrast and export show their results', async ({ page }) => {
  await open(page, 'playground/#style=android');
  await page.locator('baroni-tab[panel="contrast"]').click();
  const rows = page.locator('[data-contrast-rows] tr');
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();
  await expect(page.locator('[data-contrast-count]')).toHaveText(`${total}/${total}`);

  await page.locator('baroni-tab[panel="export"]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-download="css"]').click()]);
  expect(download.suggestedFilename()).toBe('theme.css');
  await expect(page.locator('[data-output="md"]')).toBeVisible();
});
