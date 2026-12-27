// Reference images of the parts that break most: each theme in light and dark. A difference is either a bug or a change
// on purpose; for the second, make the images again (see site/README.md) and review them with the change.
import { test, expect, open, saveTheme } from './fixtures.js';

test.use({ viewport: { width: 1280, height: 900 }, contextOptions: { reducedMotion: 'reduce' } });

const shoot = async (target, name, options) => expect(target).toHaveScreenshot(`${name}.png`, { maxDiffPixelRatio: 0.01, ...options });

for (const theme of ['light', 'dark']) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page, context }) => {
      await page.clock.setFixedTime(new Date('2026-12-15T12:00:00')); // the calendar opens on the current month
      await saveTheme(context, theme);
    });

    test('landing, top', async ({ page }) => {
      await open(page);
      await shoot(page, `landing-${theme}`);
    });

    test('landing, themes', async ({ page }) => {
      await open(page);
      await page.addStyleTag({ content: '.top { visibility: hidden; }' }); // the floating header would cover part of it
      await shoot(page.locator('#themes'), `landing-themes-${theme}`);
    });

    for (const style of ['baroni', 'ios-glass', 'android']) {
      test(`playground, ${style}`, async ({ page }) => {
        await open(page, `playground/#style=${style}`);
        // On whole pixels: its place in the page can end on half a pixel, which changes every edge.
        await page.addStyleTag({ content: '.top { display: none; } .panes { position: absolute; inset: 0 auto auto 0; inline-size: 800px; z-index: 9999; }' });
        await shoot(page.locator('.panes'), `playground-${style}-${theme}`);
      });
    }

    test('docs page', async ({ page }) => {
      await open(page, 'components/button/');
      await shoot(page, `docs-${theme}`, { mask: [page.locator('#sidebar')] }); // the list grows with every new page
    });
  });
}
