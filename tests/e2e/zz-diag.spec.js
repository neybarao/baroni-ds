// Temporary diagnostics for Firefox/WebKit failures. Deleted after use.
import { test } from './fixtures.js';

test('icon diag', async ({ page }) => {
  await page.goto('/iframe.html?id=components-icon--overview&viewMode=story&globals=theme:light');
  await page.locator('baroni-icon').first().waitFor();
  await page.waitForTimeout(3000);
  const info = await page.evaluate(async () => {
    await document.fonts.ready;
    const faces = [...document.fonts].filter((f) => f.family.includes('Baroni')).map((f) => [f.family, f.status, f.weight, f.style, f.featureSettings]);
    const rows = [...document.querySelectorAll('baroni-icon')].slice(0, 40).map((el) => {
      const g = el.shadowRoot.querySelector('[part="glyph"]');
      const s = g?.firstElementChild;
      const cs = s ? getComputedStyle(s) : null;
      return [el.getAttribute('name'), el.variant, el.getAttribute('weight'), Math.round(g?.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().width), cs?.fontFamily, cs?.fontWeight, cs?.fontFeatureSettings, cs?.fontVariantLigatures];
    });
    return { faces, check: [document.fonts.check('24px "Baroni Stroke"'), document.fonts.check('24px "Baroni Filled"')], rows };
  });
  console.log('ICONDIAG ' + JSON.stringify(info));
});

test('radio diag', async ({ page }) => {
  page.on('console', (m) => console.log('PAGE ' + m.text()));
  await page.goto('/iframe.html?id=components-radio-group--overview&viewMode=story&globals=theme:light');
  await page.locator('baroni-radio').first().waitFor();
  const form = page.locator('form[data-demo]');
  const state = () => form.evaluate((f) => {
    const g = f.querySelector('baroni-radio-group');
    const r = f.querySelector('baroni-radio[value="pickup"]');
    return { value: g.value, valid: f.checkValidity(), rChecked: r.checked, inputChecked: r.shadowRoot.querySelector('input').checked, active: document.activeElement?.tagName, fd: JSON.stringify(Object.fromEntries(new FormData(f))) };
  });
  await form.evaluate((f) => { f.addEventListener('submit', () => console.log('submit fired')); f.addEventListener('change', (e) => console.log('change on ' + e.target.tagName)); f.addEventListener('invalid', (e) => console.log('invalid on ' + e.target.tagName), true); });
  console.log('S0 ' + JSON.stringify(await state()));
  await form.getByRole('button', { name: 'Submit' }).click();
  console.log('S1 ' + JSON.stringify(await state()));
  await form.locator('baroni-radio[value="pickup"] label').click();
  await page.waitForTimeout(300);
  console.log('S2 ' + JSON.stringify(await state()));
  await form.getByRole('button', { name: 'Submit' }).click();
  await page.waitForTimeout(300);
  console.log('S3 ' + JSON.stringify(await state()) + ' output=' + (await form.locator('output').textContent()));
});
