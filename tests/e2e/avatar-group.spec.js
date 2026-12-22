// <baroni-avatar-group> overlap and overflow in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-avatar-group--overview&viewMode=story&globals=theme:light';
const group = (page, sel) => page.locator(`baroni-avatar-group${sel}`);

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await page.locator('baroni-avatar-group').first().waitFor();
});

test('is a named group that lists each avatar', async ({ page }) => {
  const g = group(page, '[data-group="all"]');
  await expect(g.getByRole('group', { name: 'Project members' })).toBeVisible();
  await expect(g.getByRole('img')).toHaveCount(4);
});

test('avatars overlap by a quarter of their size', async ({ page }) => {
  const boxes = await group(page, '[data-group="all"]').evaluate((el) =>
    [...el.querySelectorAll('baroni-avatar')].map((a) => a.getBoundingClientRect()),
  );
  for (let i = 1; i < boxes.length; i++) {
    expect(Math.round(boxes[i - 1].right - boxes[i].left)).toBe(Math.round(boxes[i].width / 4));
  }
});

test('max collapses the rest into a +N avatar', async ({ page }) => {
  const g = group(page, '[data-group="max"]');
  await expect(g.getByRole('img')).toHaveCount(4);
  await expect(g.getByRole('img', { name: '3 more' })).toBeVisible();
  const text = await g.evaluate((el) => el.shadowRoot.querySelector('[part="overflow"]').shadowRoot.querySelector('[part="initials"]').textContent);
  expect(text).toBe('+3');
});

test('size on the group sizes every avatar', async ({ page }) => {
  const sizes = await group(page, '[data-size="lg"]').evaluate((el) => [...el.querySelectorAll('baroni-avatar')].map((a) => a.getAttribute('size')));
  expect(new Set(sizes)).toEqual(new Set(['lg']));
});

test('the ring takes the color of the surface behind the group', async ({ page }) => {
  const s = await group(page, '[data-group="sunken"]').evaluate((el) => {
    const shadow = getComputedStyle(el.querySelector('baroni-avatar')).boxShadow;
    const probe = document.createElement('div');
    probe.style.color = 'var(--baroni-color-background-surface-sunken)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.remove();
    return { shadow, want };
  });
  expect(s.shadow.startsWith(s.want)).toBe(true);
});

test('avatars overlap by a quarter of their size from right to left in RTL', async ({ page }) => {
  const g = group(page, '[data-group="all"]');
  await g.evaluate((el) => (el.dir = 'rtl'));
  const boxes = await g.locator('baroni-avatar').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(4);
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].x).toBeLessThan(boxes[i - 1].x);
    expect(Math.round(boxes[i].right - boxes[i - 1].left)).toBe(Math.round(boxes[i].width / 4));
  }
});
