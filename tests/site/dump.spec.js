import { test, open } from './fixtures.js';
test.use({ viewport: { width: 1280, height: 900 }, contextOptions: { reducedMotion: 'reduce' } });
test('dump', async ({ page }) => {
  await open(page, 'playground/');
  await page.addStyleTag({ content: '.top { display: none; } .panes { position: absolute; inset: 0 auto auto 0; inline-size: 800px; z-index: 9999; }' });
  const out = await page.evaluate(() => { const L = []; const w = (n, path) => { if (!n.checkVisibility()) return; const r = n.getBoundingClientRect(); L.push(['DUMP ' + path, r.y, r.height, r.width].join(' | ')); [...(n.shadowRoot?.children ?? []), ...n.children].forEach((c, i) => w(c, path + '>' + c.localName + i)); }; w(document.querySelector('.panes'), ''); return L; });
  console.log(out.join('\n'));
});
