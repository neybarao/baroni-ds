// Temporary diagnostics for the Firefox radio-group form failure. Deleted after use.
import { test } from './fixtures.js';

const url = '/iframe.html?id=components-radio-group--overview&viewMode=story&globals=theme:light';
async function setup(page, tag) {
  page.on('console', (m) => console.log(`${tag} PAGE ${m.text()}`));
  await page.goto(url);
  await page.locator('baroni-radio').first().waitFor();
  const form = page.locator('form[data-demo]');
  await form.evaluate((f) => {
    f.addEventListener('submit', () => console.log('submit fired'));
    f.addEventListener('change', (e) => console.log('change on ' + e.target.tagName));
    document.addEventListener('click', (e) => console.log('click target ' + e.composedPath().slice(0, 4).map((n) => n.tagName || n.nodeName).join('<')), true);
  });
  const state = () => form.evaluate((f) => {
    const g = f.querySelector('baroni-radio-group');
    const r = f.querySelector('baroni-radio[value="pickup"]');
    const a = document.activeElement;
    return { value: g.value, rChecked: r.checked, inputChecked: r.shadowRoot.querySelector('input').checked, active: a?.tagName + '/' + a?.shadowRoot?.activeElement?.tagName + ':' + a?.getAttribute?.('value') };
  });
  return { form, state };
}

for (const variant of ['noSubmitFirst', 'twoClicks', 'clickInput', 'escapeFirst']) {
  test(`radio ${variant}`, async ({ page }) => {
    const { form, state } = await setup(page, variant);
    if (variant !== 'noSubmitFirst') await form.getByRole('button', { name: 'Submit' }).click();
    console.log(`${variant} S1 ${JSON.stringify(await state())}`);
    if (variant === 'escapeFirst') await page.keyboard.press('Escape');
    if (variant === 'clickInput') await form.locator('baroni-radio[value="pickup"]').locator('input').click({ force: true });
    else await form.locator('baroni-radio[value="pickup"] label').click();
    console.log(`${variant} S2 ${JSON.stringify(await state())}`);
    if (variant === 'twoClicks') {
      await form.locator('baroni-radio[value="pickup"] label').click();
      console.log(`${variant} S2b ${JSON.stringify(await state())}`);
    }
  });
}
