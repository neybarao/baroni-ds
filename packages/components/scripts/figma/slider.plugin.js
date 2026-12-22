// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Slider" page: State (Default, Disabled, Error) x Value (0, 25, 50, 75, 100) = 15 variants bound to
// slider/* and input/*, with Label (text) and Show value (boolean) properties. 320px wide; resize the width only.
const VALUES = [0, 25, 50, 75, 100];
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

let page = figma.root.children.find((p) => p.name === 'Slider');
if (!page) { page = figma.createPage(); page.name = 'Slider'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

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
const labels = [];
for (const state of ['Default', 'Disabled', 'Error']) for (const value of VALUES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}, Value=${value}`;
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
  const label = text('Label', 'Volume', 'Medium', labelColor, 'input/label-font-size', 'input/label-line-height');
  const val = text('Value', String(value), 'Medium', labelColor, 'input/label-font-size', 'input/label-line-height');
  head.appendChild(label);
  head.appendChild(val);
  labels.push({ label, val });

  const ctl = figma.createFrame();
  ctl.name = 'Control';
  ctl.resize(W, H);
  ctl.fills = [];
  ctl.clipsContent = false;
  c.appendChild(ctl);
  ctl.layoutSizingHorizontal = 'FILL';
  const usable = W - THUMB;
  const cx = THUMB / 2 + (usable * value) / 100;
  const rest = figma.createRectangle();
  rest.name = 'Track';
  rest.resize(W, TRACK);
  rest.y = (H - TRACK) / 2;
  rest.cornerRadius = TRACK / 2;
  rest.fills = [paint(V(dis ? 'slider/track/disabled' : 'slider/track/default'))];
  rest.constraints = { horizontal: 'STRETCH', vertical: 'CENTER' };
  ctl.appendChild(rest);
  if (value > 0) {
    const fill = figma.createRectangle();
    fill.name = 'Fill';
    fill.resize(cx, TRACK);
    fill.y = (H - TRACK) / 2;
    fill.cornerRadius = TRACK / 2;
    fill.fills = [paint(V(dis ? 'slider/track/disabled' : 'slider/track/fill'))];
    fill.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
    ctl.appendChild(fill);
  }
  const thumb = figma.createEllipse();
  thumb.name = 'Thumb';
  thumb.resize(THUMB, THUMB);
  thumb.x = cx - THUMB / 2;
  thumb.y = (H - THUMB) / 2;
  thumb.fills = [paint(V('slider/thumb/background'))];
  thumb.strokes = [paint(V(dis ? 'slider/thumb/border-disabled' : state === 'Error' ? 'input/color/border-invalid' : 'slider/thumb/border'))];
  thumb.strokeAlign = 'INSIDE';
  thumb.setBoundVariable('strokeWeight', V('slider/thumb-border-width'));
  thumb.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
  ctl.appendChild(thumb);

  if (state === 'Error') {
    const err = text('Error', 'Above your monthly limit.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height');
    c.appendChild(err);
  }
  page.appendChild(c);
  variants.push(c);
}
const set = figma.combineAsVariants(variants, page);
set.name = 'Slider';
set.description = '<baroni-slider>. Spec: packages/components/src/atoms/baroni-slider/component.json. Docs: https://www.neybarao.com/baroni-ds/components/slider/. Native range input in code; the fill and thumb position follow the value.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Volume');
const pShow = set.addComponentProperty('Show value', 'BOOLEAN', true);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Value').componentPropertyReferences = { visible: pShow };
}
let y = 32;
for (const state of ['Default', 'Disabled', 'Error']) {
  let x = 32;
  for (const value of VALUES) {
    const v = set.children.find((n) => n.name === `State=${state}, Value=${value}`);
    v.x = x; v.y = y; x += W + 48;
  }
  y += 120;
}
set.resize(32 + VALUES.length * (W + 48), y);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const title = figma.createText();
title.name = 'Slider';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Slider';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
