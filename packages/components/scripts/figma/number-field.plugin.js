// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Number field" page: one set, State (Default/Focus/Filled/Disabled/Error) x Size (sm/md/lg), with the
// field bound to input/* and the decrease and increase buttons bound to number-field/stepper/*. Label and Value
// properties. Re-running rebuilds the page. Requires the Icon page (glyphs remove, add) and synced variables.
const STATES = ['Default', 'Focus', 'Filled', 'Disabled', 'Error'];
const SIZES = { sm: { h: 32, icon: 16, b: 24 }, md: { h: 40, icon: 20, b: 24 }, lg: { h: 48, icon: 24, b: 32 } };
const WIDTH = 280;
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const radius = (n, v) => { for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(r, V(v)); };
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Geist', style });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`);
const icon = (name, px, color, nodeName) => {
  const i = glyph(name).createInstance();
  i.name = nodeName;
  i.rescale(px / 24);
  for (const n of i.findAll((n) => n.type === 'VECTOR')) {
    if (n.strokes.length) n.strokes = [paint(color)];
    if (n.fills.length) n.fills = [paint(color)];
  }
  return i;
};
const text = (name, chars, weight, color, size, lh) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style: weight };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(V(color))];
  return t;
};

let page = figma.root.children.find((p) => p.name === 'Number field');
if (!page) { page = figma.createPage(); page.name = 'Number field'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Field
const fields = [];
for (const [size, { h, icon: px, b }] of Object.entries(SIZES)) for (const state of STATES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}, Size=${size}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH, 80);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.appendChild(text('Label', 'Quantity', 'Medium', 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
  const box = figma.createFrame();
  box.name = 'Field';
  box.layoutMode = 'HORIZONTAL';
  box.counterAxisAlignItems = 'CENTER';
  box.resize(WIDTH, h);
  box.counterAxisSizingMode = 'FIXED';
  box.setBoundVariable('height', V(`input/height/${size}`));
  box.setBoundVariable('itemSpacing', V('input/gap'));
  for (const p of ['paddingLeft', 'paddingRight']) box.setBoundVariable(p, V(`input/padding-inline/${size}`));
  radius(box, 'input/radius');
  box.fills = [paint(V(dis ? 'input/color/background-disabled' : 'input/color/background'))];
  box.strokes = [paint(V(state === 'Error' ? 'input/color/border-invalid' : state === 'Focus' ? 'input/color/border-focus' : 'input/color/border'))];
  box.strokeAlign = 'INSIDE';
  box.setBoundVariable('strokeWeight', V('input/border-width'));
  box.clipsContent = false;
  c.appendChild(box);
  box.layoutSizingHorizontal = 'FILL';
  if (state === 'Focus') {
    // Focus ring: focus-ring width, 2px outside the field box (outline-offset), as in form-field.plugin.js.
    const ring = figma.createRectangle();
    ring.name = 'Focus ring';
    box.appendChild(ring);
    ring.layoutPositioning = 'ABSOLUTE';
    ring.x = -2; ring.y = -2; ring.resize(box.width + 4, box.height + 4);
    ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    ring.fills = [];
    ring.strokes = [paint(V('focus-ring/color'))];
    ring.strokeAlign = 'OUTSIDE';
    ring.setBoundVariable('strokeWeight', V('focus-ring/width'));
    ring.cornerRadius = 10;
  }
  const stepper = (glyphName, nodeName) => {
    const s = figma.createAutoLayout('HORIZONTAL', { name: nodeName });
    s.primaryAxisAlignItems = 'CENTER';
    s.counterAxisAlignItems = 'CENTER';
    s.fills = [];
    s.resize(b, b);
    s.primaryAxisSizingMode = 'FIXED';
    s.counterAxisSizingMode = 'FIXED';
    s.setBoundVariable('width', V(`number-field/stepper/size/${size}`));
    s.setBoundVariable('height', V(`number-field/stepper/size/${size}`));
    radius(s, 'number-field/stepper/radius');
    s.appendChild(icon(glyphName, px, V(dis ? 'number-field/stepper/icon/disabled' : 'number-field/stepper/icon/default'), 'Icon'));
    return s;
  };
  box.appendChild(stepper('remove', 'Decrease'));
  const filled = state === 'Filled' || dis || state === 'Error';
  const value = text('Value', filled ? '2' : '0', 'Regular', dis ? 'input/color/text-disabled' : filled ? 'input/color/text' : 'input/color/placeholder', `input/font-size/${size}`, `input/line-height/${size}`);
  box.appendChild(value);
  value.layoutGrow = 1;
  box.appendChild(stepper('add', 'Increase'));
  if (state === 'Error') c.appendChild(text('Error', 'Only 10 seats left.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  fields.push(c);
}
const fieldSet = figma.combineAsVariants(fields, page);
fieldSet.name = 'Number field';
fieldSet.description = '<baroni-number-field>. Spec: packages/components/src/atoms/baroni-number-field/component.json. Docs: https://www.neybarao.com/baroni-ds/components/number-field/. The decrease and increase buttons are out of the tab order (arrow keys step) and disable at the ends of the range.';
const pLabel = fieldSet.addComponentProperty('Label', 'TEXT', 'Quantity');
const pValue = fieldSet.addComponentProperty('Value', 'TEXT', '2');
for (const v of fieldSet.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  if (!v.name.startsWith('State=Default') && !v.name.startsWith('State=Focus')) v.findOne((n) => n.name === 'Value').componentPropertyReferences = { characters: pValue };
}
let y = 32;
for (const size of Object.keys(SIZES)) {
  let x = 32;
  for (const state of STATES) {
    const v = fieldSet.children.find((n) => n.name === `State=${state}, Size=${size}`);
    v.x = x; v.y = y; x += WIDTH + 40;
  }
  y += 130;
}
fieldSet.resize(32 + STATES.length * (WIDTH + 40), y);
fieldSet.x = 0; fieldSet.y = 120;
fieldSet.fills = [paint(V('color/background/canvas', 'Theme'))];
fieldSet.cornerRadius = 16;

const title = figma.createText();
title.name = 'Number field';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Number field';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: fieldSet.id, variants: fieldSet.children.length };
