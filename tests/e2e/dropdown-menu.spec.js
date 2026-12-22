// <baroni-dropdown-menu> behavior in the built Storybook (WAI-ARIA menu button pattern).
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-dropdown-menu--overview&viewMode=story&globals=theme:light';
const isOpen = (loc) => loc.evaluate((el) => el.shadowRoot.querySelector('[part="menu"]').matches(':popover-open'));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-dropdown-menu').first().waitFor();
});

test('click opens the menu on the first item and wires aria', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menu', { name: 'Actions', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
});

test('arrow keys, Home and End move focus, skipping disabled items and wrapping', async ({ page }) => {
  await page.getByRole('button', { name: 'Actions', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Download' })).toBeFocused();
  await page.keyboard.press('ArrowDown'); // Archive is disabled
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
  await page.keyboard.press('s'); // typeahead
  await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
});

test('ArrowUp on the trigger opens on the last item', async ({ page }) => {
  await page.getByRole('button', { name: 'Actions', exact: true }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
});

test('Enter chooses an item: fires baroni-select, closes and returns focus', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-demo] output')).toHaveText('Chose: share');
  await expect.poll(() => isOpen(menu)).toBe(false);
  await expect(trigger).toBeFocused();
});

test('clicking an item chooses it; disabled items do nothing', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  await page.getByRole('button', { name: 'Actions', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Archive' }).click({ force: true }); // aria-disabled: Playwright would wait
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.getByRole('menuitem', { name: 'Download' }).click();
  await expect(page.locator('[data-demo] output')).toHaveText('Chose: download');
  await expect.poll(() => isOpen(menu)).toBe(false);
});

test('Escape closes and returns focus; a click outside closes', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  const trigger = page.getByRole('button', { name: 'Actions', exact: true });
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => isOpen(menu)).toBe(false);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect.poll(() => isOpen(menu)).toBe(true);
  await page.mouse.click(5, 5);
  await expect.poll(() => isOpen(menu)).toBe(false);
});

test('an icon-only trigger names the menu and bottom-end aligns the end edges', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-icon]');
  await page.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();
  const g = await menu.evaluate((el) => ({
    m: el.shadowRoot.querySelector('[part="menu"]').getBoundingClientRect().right,
    a: el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect().right,
  }));
  expect(Math.abs(g.m - g.a)).toBeLessThan(2);
});

test('the default menu aligns to the right edge of its trigger in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1200 });
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const menu = page.locator('baroni-dropdown-menu[data-default]');
  await menu.evaluate((el) => {
    // Leave enough room for the menu on either side of the trigger.
    el.style.position = 'fixed';
    el.style.insetBlockStart = '25%';
    el.style.insetInlineStart = '50%';
  });
  await menu.getByRole('button', { name: 'Actions', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => isOpen(menu)).toBe(true);
  const g = await menu.evaluate((el) => ({
    m: el.shadowRoot.querySelector('[part="menu"]').getBoundingClientRect().right,
    a: el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect().right,
  }));
  expect(Math.abs(g.m - g.a)).toBeLessThan(2);
});

test('checkbox items toggle aria-checked and keep the menu open', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-check]');
  const events = [];
  await page.exposeFunction('logSelect', (d) => events.push(d));
  await menu.evaluate((el) => el.addEventListener('baroni-select', (e) => window.logSelect({ value: e.detail.value, checked: e.detail.checked })));
  await menu.getByRole('button', { name: 'View' }).click();
  const grid = page.getByRole('menuitemcheckbox', { name: 'Show grid' });
  await expect(grid).toHaveAttribute('aria-checked', 'true');
  await grid.click();
  await expect(grid).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitemcheckbox', { name: 'Show rulers' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitemcheckbox', { name: 'Show rulers' })).toHaveAttribute('aria-checked', 'true');
  expect(events).toEqual([
    { value: 'grid', checked: false },
    { value: 'rulers', checked: true },
  ]);
});

test('radio items check one per name and close the menu', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-check]');
  await menu.getByRole('button', { name: 'View' }).click();
  await page.getByRole('menuitemradio', { name: 'Sort by date' }).click();
  await expect(page.getByRole('menu')).toBeHidden();
  await menu.getByRole('button', { name: 'View' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Sort by date' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('menuitemradio', { name: 'Sort by name' })).toHaveAttribute('aria-checked', 'false');
  // Checkbox items are a separate group.
  await expect(page.getByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveAttribute('aria-checked', 'true');
});

test('a canceled baroni-select undoes the change', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-check]');
  await menu.evaluate((el) => el.addEventListener('baroni-select', (e) => e.preventDefault()));
  await menu.getByRole('button', { name: 'View' }).click();
  await page.getByRole('menuitemradio', { name: 'Sort by size' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Sort by size' })).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('menuitemradio', { name: 'Sort by name' })).toHaveAttribute('aria-checked', 'true');
});

test('link items navigate after choosing', async ({ page }) => {
  const menu = page.locator('baroni-dropdown-menu[data-links]');
  await menu.getByRole('button', { name: 'Help' }).click();
  await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).click();
  await expect(page).toHaveURL(/#shortcuts$/);
});

test.describe('submenus', () => {
  const root = (page) => page.locator('baroni-dropdown-menu[data-sub]');
  const sub = (page) => root(page).locator(':scope > baroni-dropdown-menu');
  const subsub = (page) => sub(page).locator(':scope > baroni-dropdown-menu');

  test('the submenu item announces its popup and the parent keyboard reaches it', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    const share = page.getByRole('menuitem', { name: 'Share' });
    await expect(share).toHaveAttribute('aria-haspopup', 'menu');
    await expect(share).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(share).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  });

  test('Arrow Right opens the submenu on its first item, Arrow Left closes it and returns to its item', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await isOpen(sub(page))).toBe(true);
    expect(await isOpen(root(page))).toBe(true);
    await expect(page.getByRole('menuitem', { name: 'Share' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    expect(await isOpen(sub(page))).toBe(false);
    expect(await isOpen(root(page))).toBe(true);
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
  });

  test('Arrow Left opens the submenu and Arrow Right closes it in RTL', async ({ page }) => {
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await page.getByRole('button', { name: 'File' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const share = page.getByRole('menuitem', { name: 'Share' });
    await expect(share).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => isOpen(sub(page))).toBe(true);
    await expect(share).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => isOpen(sub(page))).toBe(false);
    expect(await isOpen(root(page))).toBe(true);
    await expect(share).toHaveAttribute('aria-expanded', 'false');
    await expect(share).toBeFocused();
  });

  test('the submenu opens to the left in RTL', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1200 });
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await root(page).evaluate((el) => {
      // Leave room to open the root menu and submenu without flipping.
      el.style.position = 'fixed';
      el.style.insetBlockStart = '25%';
      el.style.insetInlineStart = '40%';
    });
    await page.getByRole('button', { name: 'File' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect.poll(() => isOpen(sub(page))).toBe(true);
    const g = await sub(page).evaluate((el) => ({
      m: el.shadowRoot.querySelector('[part="menu"]').getBoundingClientRect().right,
      a: el.shadowRoot.querySelector('[part="anchor"]').getBoundingClientRect().left,
    }));
    expect(g.m).toBeLessThanOrEqual(g.a);
  });

  test('Escape in a submenu closes only that level', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await isOpen(sub(page))).toBe(false);
    expect(await isOpen(root(page))).toBe(true);
    await page.keyboard.press('Escape');
    expect(await isOpen(root(page))).toBe(false);
    await expect(page.getByRole('button', { name: 'File' })).toBeFocused();
  });

  test('choosing an item two levels deep fires baroni-select once and closes every level', async ({ page }) => {
    await root(page).evaluate((el) => {
      el.dataset.selected = '';
      el.addEventListener('baroni-select', (e) => (el.dataset.selected += e.detail.value + ';'));
    });
    await page.getByRole('button', { name: 'File' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: 'More apps' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menuitem', { name: 'Chat' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(root(page)).toHaveAttribute('data-selected', 'chat;');
    for (const m of [root(page), sub(page), subsub(page)]) await expect.poll(() => isOpen(m)).toBe(false);
    await expect(page.getByRole('button', { name: 'File' })).toBeFocused();
  });

  test('hovering the submenu item opens it, hovering a sibling closes it, clicking a nested item chooses it', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    await page.getByRole('menuitem', { name: 'Share' }).hover();
    await expect.poll(() => isOpen(sub(page))).toBe(true);
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.getByRole('menuitem', { name: 'Rename' }).hover();
    await expect.poll(() => isOpen(sub(page))).toBe(false);
    await page.getByRole('menuitem', { name: 'Share' }).hover();
    await expect.poll(() => isOpen(sub(page))).toBe(true);
    await page.getByRole('menuitem', { name: 'Copy link' }).click();
    await expect.poll(() => isOpen(root(page))).toBe(false);
  });

  test('a click outside closes every level', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await isOpen(sub(page))).toBe(true);
    await page.mouse.click(5, 5);
    await expect.poll(() => isOpen(sub(page))).toBe(false);
    await expect.poll(() => isOpen(root(page))).toBe(false);
  });
});
