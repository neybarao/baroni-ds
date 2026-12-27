// Light and dark mode: one choice for the whole site, applied to all of the page at once.
import { test, expect, open, saveTheme, colors, expectSameColors, expectLook } from './fixtures.js';

test.use({ colorScheme: 'light' });

const PAGES = { landing: '', playground: 'playground/', docs: 'components/button/' };
// The button that switches the site from light to dark on each kind of page.
const TOGGLE = { landing: '[data-theme-toggle]', playground: '[data-theme-toggle]', docs: '[data-theme-choice="dark"]' };

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name}: switching to dark changes everything at once, as if the page had opened in dark`, async ({ page, context }) => {
    await open(page, path);
    await expectLook(page, 'light');
    const switched = await colors(page, { press: TOGGLE[name] });

    const fresh = await context.newPage();
    await open(fresh, path);
    await expectLook(fresh, 'dark');
    expectSameColors(switched, await colors(fresh), 'colors right after the switch');
  });

  test(`${name}: opens in the saved theme before any script of the site runs`, async ({ page, context }) => {
    await saveTheme(context, 'dark');
    await page.route(/\/assets\/.*\.js$/, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto(path);
    await expectLook(page, 'dark');
  });

  test(`${name}: without a choice, follows the operating system, also when it changes`, async ({ page }) => {
    await open(page, path);
    await expectLook(page, 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectLook(page, 'dark');
    if (name === 'playground') await expect(page.locator('.panes')).toHaveAttribute('data-show', 'dark');
  });

  test(`${name}: follows a change made in another tab`, async ({ page, context }) => {
    await open(page, path);
    const other = await context.newPage();
    await open(other, 'introduction/');
    await other.locator('[data-theme-choice="dark"]').click();
    await expectLook(page, 'dark');
  });

  test(`${name}: shows the current theme when Back brings it from memory`, async ({ page }) => {
    await open(page, path);
    await page.evaluate(() => {
      localStorage.setItem('baroni-docs-theme', 'dark'); // chosen on another page meanwhile
      dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expectLook(page, 'dark');
  });
}

test('the choice stays from page to page, and with Back and Forward', async ({ page }) => {
  await open(page);
  await page.locator('[data-theme-toggle]').click();
  await expectLook(page, 'dark');

  await page.locator('.top baroni-button.ink').click();
  await expect(page).toHaveURL(/\/introduction\/$/);
  await expectLook(page, 'dark');
  await expect(page.locator('[data-theme-choice="dark"]')).toHaveAttribute('aria-pressed', 'true');

  await page.locator('.pager-link.next').click();
  await expect(page).not.toHaveURL(/\/introduction\/$/);
  await expectLook(page, 'dark');
  await page.locator('[data-theme-choice="light"]').click();
  await expectLook(page, 'light');

  await page.goBack({ waitUntil: 'commit' });
  await expect(page).toHaveURL(/\/introduction\/$/);
  await expectLook(page, 'light');
  await expect(page.locator('[data-theme-choice="light"]')).toHaveAttribute('aria-pressed', 'true');

  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('body.landing')).toBeVisible();
  await expectLook(page, 'light');

  await page.goForward({ waitUntil: 'commit' });
  await expect(page).toHaveURL(/\/introduction\/$/);
  await expectLook(page, 'light');
});

test('the theme demos on the landing page follow the site', async ({ page }) => {
  await open(page);
  const demos = page.locator('[data-demo]');
  const all = (theme) => expect.poll(() => demos.evaluateAll((list) => [...new Set(list.map((d) => d.dataset.theme))])).toEqual([theme]);
  await all('light');
  await page.locator('[data-theme-toggle]').click();
  await all('dark');
  await expect(page.locator('[data-control="theme"]')).toHaveJSProperty('value', 'dark');
});

test('the embedded explainer follows the site', async ({ page }) => {
  await open(page, 'how-it-works/');
  const explainer = page.frameLocator('.explainer-frame');
  for (const theme of ['dark', 'light']) {
    await page.locator(`.header-tools [data-theme-choice="${theme}"]`).click();
    await expect(explainer.locator(`[data-theme-choice="${theme}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
});
