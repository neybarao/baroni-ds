// Figma: Slider ticks set (Labels x State) and an example on the Slider page. Run after syncing slider/tick* variables (npm run figma:export, run-5). D99.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => { const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col); if (!v) throw new Error('missing ' + name); return v; };
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
const page = await figma.getNodeByIdAsync('74:13');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => ['Slider ticks', 'Example: ticks'].includes(n.name))) n.remove();
const W = 320, THUMB = 20, VALUES = [0, 25, 50, 75, 100];
const variants = [];
for (const [labels, dis] of [[false, false], [true, false], [false, true], [true, true]]) {
  const c = figma.createComponent();
  c.name = `Labels=${labels ? 'On' : 'Off'}, State=${dis ? 'Disabled' : 'Default'}`;
  c.resize(W, labels ? 28 : 8);
  c.fills = [];
  c.clipsContent = false;
  for (const v of VALUES) {
    const t = figma.createAutoLayout('VERTICAL', { name: `Tick ${v}` });
    t.counterAxisAlignItems = 'CENTER';
    t.fills = [];
    t.setBoundVariable('itemSpacing', V('slider/tick-gap'));
    const m = figma.createRectangle();
    m.name = 'Mark';
    m.resize(2, 8);
    m.setBoundVariable('width', V('slider/tick-width'));
    m.setBoundVariable('height', V('slider/tick-height'));
    m.cornerRadius = 1;
    m.fills = [paint(V(dis ? 'slider/tick/disabled' : 'slider/tick/default'))];
    t.appendChild(m);
    if (labels) {
      const tx = figma.createText();
      tx.name = 'Label';
      tx.fontName = { family: 'Geist', style: 'Regular' };
      tx.characters = String(v);
      tx.setBoundVariable('fontSize', V('input/help-font-size'));
      tx.setBoundVariable('lineHeight', V('input/help-line-height'));
      tx.fills = [paint(V(dis ? 'input/color/text-disabled' : 'input/color/help'))];
      t.appendChild(tx);
    }
    c.appendChild(t);
    t.x = THUMB / 2 + (W - THUMB) * (v / 100) - t.width / 2;
    t.y = 0;
  }
  page.appendChild(c);
  variants.push(c);
}
const set = figma.combineAsVariants(variants, page);
set.name = 'Slider ticks';
set.description = 'Tick marks under baroni-slider / baroni-range-slider (tick-step, tick-labels). Place under a Slider: each mark lines up with the thumb centre (half a thumb in from each end). Decorative in code (aria-hidden). Spec: packages/components/src/atoms/baroni-slider/component.json.';
set.children.forEach((v, i) => { v.x = 32 + (i % 2) * (W + 48); v.y = 32 + Math.floor(i / 2) * 72; });
set.resize(32 + 2 * (W + 48), 32 + 2 * 72 + 8);
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
const right = 0;
set.x = 0; set.y = 1064;
const slider = (await figma.getNodeByIdAsync('74:136')).children.find((n) => n.name === 'State=Default, Value=50');
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: ticks' });
ex.itemSpacing = 2;
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
page.appendChild(ex);
ex.appendChild(slider.createInstance());
const tk = set.children.find((n) => n.name === 'Labels=On, State=Default').createInstance();
ex.appendChild(tk);
// Pull the ticks up to just under the track, like the code (track centre + tick gap).
tk.layoutPositioning = 'AUTO';
ex.itemSpacing = -10;
ex.x = set.x + set.width + 80; ex.y = set.y;
await ex.screenshot({ scale: 2 });
return { sync: globalThis.__sync, set: set.id, example: ex.id };
