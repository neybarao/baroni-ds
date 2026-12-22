// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Adds the "Range slider" set to the Slider page (run after slider.plugin.js, which rebuilds that page): State
// (Default, Disabled, Error) x Range (25-75, 0-100, 50-50) = 9 variants bound to slider/* and input/*, with Label (text)
// and Show value (boolean) properties. 320px wide. Re-running replaces only the Range slider set.
const RANGES = [[25, 75], [0, 100], [50, 50]];
const W = 320, THUMB = 20, TRACK = 4, H = 32;
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });

const page = figma.root.children.find((p) => p.name === 'Slider');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => n.name === 'Range slider')) n.remove();
const slider = page.children.find((n) => n.type === 'COMPONENT_SET' && n.name === 'Slider');

const text = (name, chars, style, color, size, lh) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(V(color))];
  return t;
};
const variants = [];
for (const state of ['Default', 'Disabled', 'Error']) for (const [a, b] of RANGES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}, Range=${a}-${b}`;
  c.layoutMode = 'VERTICAL';
  c.resize(W, 80);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  const head = figma.createFrame();
  head.name = 'Head';
  head.layoutMode = 'HORIZONTAL';
  head.primaryAxisAlignItems = 'SPACE_BETWEEN';
  head.fills = [];
  c.appendChild(head);
  head.layoutSizingHorizontal = 'FILL';
  head.layoutSizingVertical = 'HUG';
  const labelColor = dis ? 'input/color/text-disabled' : 'input/color/label';
  head.appendChild(text('Label', 'Price', 'Medium', labelColor, 'input/label-font-size', 'input/label-line-height'));
  head.appendChild(text('Value', `$${a * 5} – $${b * 5}`, 'Medium', labelColor, 'input/label-font-size', 'input/label-line-height'));
  const ctl = figma.createFrame();
  ctl.name = 'Control';
  ctl.resize(W, H);
  ctl.fills = [];
  ctl.clipsContent = false;
  c.appendChild(ctl);
  ctl.layoutSizingHorizontal = 'FILL';
  const usable = W - THUMB;
  const xa = THUMB / 2 + (usable * a) / 100;
  const xb = THUMB / 2 + (usable * b) / 100;
  const bar = (name, x, w, color) => {
    const r = figma.createRectangle();
    r.name = name;
    r.resize(Math.max(0.01, w), TRACK);
    r.x = x;
    r.y = (H - TRACK) / 2;
    r.cornerRadius = TRACK / 2;
    r.fills = [paint(V(color))];
    r.constraints = { horizontal: name === 'Track' ? 'STRETCH' : 'SCALE', vertical: 'CENTER' };
    ctl.appendChild(r);
  };
  bar('Track', 0, W, dis ? 'slider/track/disabled' : 'slider/track/default');
  if (xb > xa) bar('Fill', xa, xb - xa, dis ? 'slider/track/disabled' : 'slider/track/fill');
  for (const [name, cx] of [['Start thumb', xa], ['End thumb', xb]]) {
    const t = figma.createEllipse();
    t.name = name;
    t.resize(THUMB, THUMB);
    t.x = cx - THUMB / 2;
    t.y = (H - THUMB) / 2;
    t.fills = [paint(V('slider/thumb/background'))];
    t.strokes = [paint(V(dis ? 'slider/thumb/border-disabled' : state === 'Error' ? 'input/color/border-invalid' : 'slider/thumb/border'))];
    t.strokeAlign = 'INSIDE';
    t.setBoundVariable('strokeWeight', V('slider/thumb-border-width'));
    t.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
    ctl.appendChild(t);
  }
  if (state === 'Error') c.appendChild(text('Error', 'Narrow the range to search.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  variants.push(c);
}
const set = figma.combineAsVariants(variants, page);
set.name = 'Range slider';
set.description = '<baroni-range-slider>. Spec: packages/components/src/atoms/baroni-range-slider/component.json. Docs: https://www.neybarao.com/baroni-ds/components/range-slider/. Two native range inputs in code; a thumb stops at the other one.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Price');
const pShow = set.addComponentProperty('Show value', 'BOOLEAN', true);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Value').componentPropertyReferences = { visible: pShow };
}
let y = 32;
for (const state of ['Default', 'Disabled', 'Error']) {
  let x = 32;
  for (const [a, b] of RANGES) {
    const v = set.children.find((n) => n.name === `State=${state}, Range=${a}-${b}`);
    v.x = x; v.y = y; x += W + 48;
  }
  y += 120;
}
set.resize(32 + RANGES.length * (W + 48), y);
set.x = 0; set.y = slider ? slider.y + slider.height + 80 : 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
await set.screenshot({ scale: 0.6 });
return { page: page.id, set: set.id, variants: set.children.length };
