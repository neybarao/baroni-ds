// <baroni-pagination> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-pagination--overview&viewMode=story&globals=theme:light';
const pg = (page, name) => page.locator(`baroni-pagination[data-p="${name}"]`);
const visible = (loc) => loc.evaluate((el) => [...el.shadowRoot.querySelectorAll('li')].map((li) => li.textContent.trim().replace(/\s+/g, ' ')));

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-pagination').first().waitFor();
});

test('is a named navigation with a list and the current page', async ({ page }) => {
  const p = pg(page, 'middle');
  await expect(p.getByRole('navigation', { name: 'Pagination' })).toBeVisible();
  await expect(p.getByRole('button', { name: 'Page 6' })).toHaveAttribute('aria-current', 'page');
  await expect(p.getByRole('listitem')).toHaveCount(await p.evaluate((el) => el.shadowRoot.querySelectorAll('li').length));
});

test('shows boundaries, siblings and gaps', async ({ page }) => {
  expect(await visible(pg(page, 'middle'))).toEqual(['Previous', '1', '…', '5', '6', '7', '…', '12', 'Next']);
  expect(await visible(pg(page, 'buttons'))).toEqual(['Previous', '1', '2', '…', '12', 'Next']);
  // A gap that would hide one page shows the page.
  expect(await visible(pg(page, 'few'))).toEqual(['Previous', '1', '2', '3', '4', 'Next']);
});

test('previous is aria-disabled on the first page and does nothing', async ({ page }) => {
  const p = pg(page, 'buttons');
  const prev = p.getByRole('button', { name: 'Previous' });
  await expect(prev).toHaveAttribute('aria-disabled', 'true');
  await prev.dispatchEvent('click');
  await expect(p).toHaveAttribute('page', '1');
});

test('buttons change the page and fire baroni-change', async ({ page }) => {
  const p = pg(page, 'buttons');
  const got = p.evaluate((el) => new Promise((r) => el.addEventListener('baroni-change', (e) => r(e.detail.page), { once: true })));
  await p.getByRole('button', { name: 'Next' }).click();
  expect(await got).toBe(2);
  await expect(p).toHaveAttribute('page', '2');
  await p.getByRole('button', { name: 'Page 3' }).click();
  await expect(p.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
});

test('canceling baroni-change keeps the page', async ({ page }) => {
  const p = pg(page, 'middle');
  await p.evaluate((el) => el.addEventListener('baroni-change', (e) => e.preventDefault()));
  await p.getByRole('button', { name: 'Next' }).click();
  await expect(p).toHaveAttribute('page', '6');
});

test('href-template makes links; next is disabled on the last page', async ({ page }) => {
  const p = pg(page, 'links');
  await expect(p.getByRole('link', { name: 'Page 11' })).toHaveAttribute('href', '#page-11');
  await expect(p.getByRole('link', { name: 'Page 12' })).toHaveAttribute('aria-current', 'page');
  const nextLink = p.getByRole('link', { name: 'Next' });
  await expect(nextLink).toHaveAttribute('aria-disabled', 'true');
  expect(await nextLink.getAttribute('href')).toBeNull();
});

test('compact shows the summary', async ({ page }) => {
  expect(await visible(pg(page, 'compact'))).toEqual(['Previous', 'Page 3 of 10', 'Next']);
});

test('current page uses the current tokens; chevrons mirror in RTL', async ({ page }) => {
  const s = await pg(page, 'middle').evaluate((el) => {
    const cur = getComputedStyle(el.shadowRoot.querySelector('[aria-current="page"]'));
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-pagination-text-current)';
    probe.style.borderColor = 'var(--baroni-pagination-border-current)';
    document.body.append(probe);
    const p = getComputedStyle(probe);
    const out = { color: cur.color, border: cur.borderTopColor, wantColor: p.color, wantBorder: p.borderTopColor };
    probe.remove();
    return out;
  });
  expect(s.color).toBe(s.wantColor);
  expect(s.border).toBe(s.wantBorder);
  const t = await pg(page, 'rtl').evaluate((el) => {
    const icon = el.shadowRoot.querySelector('baroni-icon');
    return getComputedStyle(icon.shadowRoot.querySelector('[part="glyph"]')).transform;
  });
  expect(t).not.toBe('none');
});

test('the transition is instant with reduced motion', async ({ page }) => {
  const control = pg(page, 'middle').getByRole('button', { name: 'Page 6' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(control).toHaveCSS('transition-duration', '0.1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(control).toHaveCSS('transition-duration', '0s');
});
