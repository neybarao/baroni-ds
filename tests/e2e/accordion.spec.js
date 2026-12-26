// <baroni-accordion> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-accordion--overview&viewMode=story&globals=theme:light';
const acc = (page, name) => page.locator(`baroni-accordion[data-acc="${name}"]`);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(overview);
  await page.locator('baroni-accordion-item').first().waitFor();
});

test('several sections can be open', async ({ page }) => {
  const a = acc(page, 'multi');
  await a.getByRole('button', { name: 'Returns' }).click();
  await expect(a.getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-expanded', 'true');
  await expect(a.getByRole('button', { name: 'Returns' })).toHaveAttribute('aria-expanded', 'true');
  await expect(a.getByRole('region', { name: 'Returns' })).toBeVisible();
});

test('exclusive keeps one open', async ({ page }) => {
  const a = acc(page, 'exclusive');
  await a.getByRole('button', { name: 'Returns' }).click();
  await expect(a.getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-expanded', 'false');
  await expect(a.getByRole('button', { name: 'Returns' })).toHaveAttribute('aria-expanded', 'true');
  await expect(a.getByRole('region', { name: 'Shipping' })).toBeHidden();
});

test('arrow keys, Home and End move between headings', async ({ page }) => {
  const a = acc(page, 'multi');
  await a.getByRole('button', { name: 'Shipping' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(a.getByRole('button', { name: 'Returns' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(a.getByRole('button', { name: 'Gift cards' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(a.getByRole('button', { name: 'Shipping' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(a.getByRole('button', { name: 'Gift cards' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(a.getByRole('button', { name: 'Shipping' })).toBeFocused();
});

test('Enter and Space toggle; disabled does not open', async ({ page }) => {
  const a = acc(page, 'multi');
  const warranty = a.getByRole('button', { name: 'Warranty' });
  await warranty.focus();
  await page.keyboard.press('Enter');
  await expect(warranty).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Space');
  await expect(warranty).toHaveAttribute('aria-expanded', 'false');
  const gift = a.getByRole('button', { name: 'Gift cards' });
  await gift.dispatchEvent('click'); // aria-disabled: Playwright's click would wait for it to be enabled
  await expect(gift).toHaveAttribute('aria-expanded', 'false');
  await expect(gift).toHaveAttribute('aria-disabled', 'true');
});

test('fires baroni-show and baroni-hide', async ({ page }) => {
  const a = acc(page, 'exclusive');
  const events = await a.evaluate(async (el) => {
    const log = [];
    for (const t of ['baroni-show', 'baroni-hide']) el.addEventListener(t, (e) => log.push(`${t}:${e.target.getAttribute('heading')}`));
    el.querySelector('baroni-accordion-item[heading="Warranty"]').shadowRoot.querySelector('[part="trigger"]').click();
    await new Promise((r) => setTimeout(r));
    return log;
  });
  expect(events).toEqual(['baroni-show:Warranty', 'baroni-hide:Shipping']);
});

test('closed content stays findable (hidden=until-found)', async ({ page }) => {
  const item = acc(page, 'multi').locator('baroni-accordion-item[heading="Returns"]');
  const { hidden, supported } = await item.evaluate((el) => ({
    hidden: el.shadowRoot.querySelector('[part="panel"]').getAttribute('hidden'),
    supported: 'onbeforematch' in HTMLElement.prototype,
  }));
  // Browsers without until-found get plain hidden (the content must never show while closed).
  expect(hidden).toBe(supported ? 'until-found' : '');
  test.skip(!supported, 'this browser has no hidden=until-found');
  await item.evaluate((el) => el.shadowRoot.querySelector('[part="panel"]').dispatchEvent(new Event('beforematch')));
  await expect(item).toHaveAttribute('open', '');
});

test('the expand chevron sits at the inline end, on the left in RTL', async ({ page }) => {
  const a = acc(page, 'multi');
  await a.evaluate((el) => (el.dir = 'rtl'));
  const item = a.locator('baroni-accordion-item[heading="Returns"]');
  const label = await item.locator('.label').boundingBox();
  const icon = await item.locator('[part="icon"]').boundingBox();
  expect(icon.x + icon.width).toBeLessThanOrEqual(label.x);
});

test.describe('height animation', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

  /** Pauses the running height animation at a fraction of its duration and reads the panel height. */
  const heightAt = (item, fraction) =>
    item.evaluate(async (el, f) => {
      el.shadowRoot.querySelector('[part="trigger"]').click();
      await el.updateComplete;
      const panel = el.shadowRoot.querySelector('[part="panel"]');
      const [a] = panel.getAnimations().filter((x) => !(x instanceof CSSTransition));
      a.pause();
      a.currentTime = a.effect.getComputedTiming().duration * f;
      return panel.getBoundingClientRect().height;
    }, fraction);
  const finish = (item) =>
    item.evaluate((el) => el.shadowRoot.querySelector('[part="panel"]').getAnimations().forEach((a) => a.finish()));

  test('opens and closes gradually, and hides the content at the end', async ({ page }) => {
    const item = acc(page, 'multi').locator('baroni-accordion-item[heading="Returns"]');
    const panel = item.locator('[part="panel"]');
    expect(await heightAt(item, 0)).toBe(0);
    await finish(item);
    await expect(panel).not.toHaveAttribute('data-animating');
    const full = (await panel.boundingBox()).height;
    expect(full).toBeGreaterThan(20);

    const closing = await heightAt(item, 0.2);
    expect(closing).toBeGreaterThan(0);
    expect(closing).toBeLessThan(full);
    await expect(panel).not.toHaveAttribute('hidden');
    // Opening again midway starts from the current height, not from zero.
    expect(await heightAt(item, 0)).toBeCloseTo(closing, 0);
    await finish(item);
    await expect(item).toHaveAttribute('open', '');
    expect((await panel.boundingBox()).height).toBeCloseTo(full, 0);

    await heightAt(item, 0.5);
    await finish(item);
    await expect(panel).toHaveAttribute('hidden');
  });

  test('find in page opens it at once', async ({ page }) => {
    const item = acc(page, 'multi').locator('baroni-accordion-item[heading="Returns"]');
    const animating = await item.evaluate(async (el) => {
      const panel = el.shadowRoot.querySelector('[part="panel"]');
      panel.dispatchEvent(new Event('beforematch'));
      await el.updateComplete;
      return panel.hasAttribute('data-animating') || panel.hasAttribute('hidden');
    });
    expect(animating).toBe(false);
  });
});
