// Ready-made animations (packages/components/src/motion) in the built Storybook.
import { test, expect } from './fixtures.js';

const url = '/iframe.html?id=foundations-animations--animations&viewMode=story&globals=theme:light';
const box = (page, name) => page.locator(`[data-box="${name}"]`);
const opacity = (el) => getComputedStyle(el).opacity;

async function open(page, reducedMotion = 'no-preference') {
  await page.emulateMedia({ reducedMotion });
  await page.goto(url);
  await page.waitForFunction(() => window.stopReveal);
}

test('animate() plays, resolves at the end and can play again', async ({ page }) => {
  await open(page);
  const runs = await box(page, 'rise').evaluate(async (el) => {
    const out = [];
    for (let i = 0; i < 2; i++) {
      const done = window.animate(el, 'rise');
      out.push(el.getAnimations().map((a) => a.animationName), getComputedStyle(el).translate);
      await done;
      out.push(el.dataset.animate, el.getAnimations().length);
    }
    return out;
  });
  const once = [['baroni-rise'], '0px 16px', 'none', 0];
  expect(runs).toEqual([...once, ...once]);
});

test('an exit leaves the element hidden, an entrance brings it back', async ({ page }) => {
  await open(page);
  const el = box(page, 'fade-out');
  expect(await el.evaluate(async (e) => (await window.animate(e, 'fade-out'), getComputedStyle(e).opacity))).toBe('0');
  expect(await el.evaluate(async (e) => (await window.animate(e, 'fade'), getComputedStyle(e).opacity))).toBe('1');
});

test('pop passes its final size, like a spring', async ({ page }) => {
  await open(page);
  const peak = await box(page, 'pop').evaluate((el) => {
    window.animate(el, 'pop');
    const [a] = el.getAnimations();
    a.pause();
    a.currentTime = a.effect.getComputedTiming().duration * 0.41;
    return Number(getComputedStyle(el).scale);
  });
  expect(peak).toBeGreaterThan(1.05);
});

test('from-start comes from the other side in RTL', async ({ page }) => {
  await open(page);
  const x = (dir) =>
    box(page, 'from-start').evaluate((el, d) => {
      el.dir = d;
      window.animate(el, 'from-start');
      return parseFloat(getComputedStyle(el).translate);
    }, dir);
  expect(await x('ltr')).toBe(-32);
  expect(await x('rtl')).toBe(32);
});

test('a list waits for the scroll, then its items enter in sequence', async ({ page }) => {
  await open(page);
  const list = page.getByTestId('list');
  const item = list.locator('li').first();
  await expect(list).toHaveAttribute('data-animate-state', 'waiting');
  expect(await item.evaluate(opacity)).toBe('0');
  await list.scrollIntoViewIfNeeded();
  await expect(list).toHaveAttribute('data-animate-state', 'visible');
  const delays = await list.locator('li').evaluateAll((els) => els.map((el) => Math.round(parseFloat(getComputedStyle(el).animationDelay) * 1000)));
  expect(delays).toEqual([0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 550, 550]);
  await expect.poll(() => list.locator('li').last().evaluate(opacity)).toBe('1');
});

test('elements added later wait too, and stopping shows everything', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    document.querySelector('[data-testid="list"]').insertAdjacentHTML('afterend', '<p id="late" data-animate="rise" data-animate-when="visible">Late</p>');
  });
  const late = page.locator('#late');
  await expect(late).toHaveAttribute('data-animate-state', 'waiting');
  await page.evaluate(() => window.stopReveal());
  await expect(late).not.toHaveAttribute('data-animate-state');
  expect(await late.evaluate(opacity)).toBe('1');
});

test('nothing is hidden when printing', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  expect(await page.getByTestId('list').locator('li').first().evaluate(opacity)).toBe('1');
});

test('reduced motion: nothing moves or waits, even with a custom duration', async ({ page }) => {
  await open(page, 'reduce');
  expect(await page.getByTestId('list').locator('li').first().evaluate(opacity)).toBe('1');
  const left = await box(page, 'shake').evaluate(async (el) => {
    el.style.setProperty('--baroni-animate-duration', '5s');
    const start = performance.now();
    await window.animate(el, 'shake');
    return performance.now() - start;
  });
  expect(left).toBeLessThan(1000);
});
