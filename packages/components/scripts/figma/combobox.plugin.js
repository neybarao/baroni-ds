// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Combobox" page: the Combobox field set (State Default/Focus/Filled/Disabled/Error x Size sm/md/lg,
// bound to input/*), the Combobox option set (State Default/Active/Selected/Disabled, bound to menu/* and combobox/*),
// and an open example: a focused field over a list panel made of option instances. Re-running rebuilds the page.
const STATES = ['Default', 'Focus', 'Filled', 'Disabled', 'Error'];
const SIZES = { sm: { h: 32, icon: 16 }, md: { h: 40, icon: 20 }, lg: { h: 48, icon: 24 } };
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

let page = figma.root.children.find((p) => p.name === 'Combobox');
if (!page) { page = figma.createPage(); page.name = 'Combobox'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Field
const fields = [];
for (const [size, { h, icon: px }] of Object.entries(SIZES)) for (const state of STATES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}, Size=${size}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH, 80);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.appendChild(text('Label', 'Country', 'Medium', 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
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
  const filled = state === 'Filled' || dis || state === 'Error';
  const value = text('Value', filled ? 'Portugal' : 'Start typing', 'Regular', dis ? 'input/color/text-disabled' : filled ? 'input/color/text' : 'input/color/placeholder', `input/font-size/${size}`, `input/line-height/${size}`);
  box.appendChild(value);
  value.layoutGrow = 1;
  box.appendChild(icon('chevron-down', px, V(dis ? 'input/color/text-disabled' : 'input/color/icon'), 'Chevron'));
  if (state === 'Error') c.appendChild(text('Error', 'Choose a country.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  fields.push(c);
}
const fieldSet = figma.combineAsVariants(fields, page);
fieldSet.name = 'Combobox';
fieldSet.description = '<baroni-combobox>. Spec: packages/components/src/atoms/baroni-combobox/component.json. Docs: https://www.neybarao.com/baroni-ds/components/combobox/. The list panel is shown in the example below.';
const pLabel = fieldSet.addComponentProperty('Label', 'TEXT', 'Country');
const pValue = fieldSet.addComponentProperty('Value', 'TEXT', 'Portugal');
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

// Option
const opts = [];
for (const state of ['Default', 'Active', 'Selected', 'Disabled']) {
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(WIDTH - 8, 32);
  c.counterAxisSizingMode = 'FIXED';
  c.primaryAxisSizingMode = 'FIXED';
  c.setBoundVariable('height', V('menu/item/height'));
  c.setBoundVariable('itemSpacing', V('menu/item/gap'));
  for (const p of ['paddingLeft', 'paddingRight']) c.setBoundVariable(p, V('menu/item/padding-inline'));
  radius(c, 'menu/item/radius');
  c.fills = state === 'Active' ? [paint(V('combobox/option/background/active'))] : [];
  const t = text('Label', 'Portugal', 'Regular', state === 'Disabled' ? 'menu/item/text/disabled' : 'menu/item/text/default', 'menu/item/font-size', 'menu/item/line-height');
  c.appendChild(t);
  t.layoutGrow = 1;
  const check = icon('check-circle', 16, V('combobox/option/indicator/selected'), 'Check');
  check.visible = state === 'Selected';
  c.appendChild(check);
  page.appendChild(c);
  opts.push(c);
}
const optSet = figma.combineAsVariants(opts, page);
optSet.name = 'Combobox option';
optSet.description = 'One option of the baroni-combobox list (role=option). Active = the option the arrow keys point at; Selected = aria-selected, with a check in the brand border color.';
const pOpt = optSet.addComponentProperty('Label', 'TEXT', 'Portugal');
for (const v of optSet.children) v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pOpt };
optSet.layoutMode = 'VERTICAL';
optSet.itemSpacing = 16;
optSet.paddingLeft = optSet.paddingRight = optSet.paddingTop = optSet.paddingBottom = 32;
optSet.primaryAxisSizingMode = 'AUTO';
optSet.counterAxisSizingMode = 'AUTO';
optSet.fills = [paint(V('color/background/canvas', 'Theme'))];
optSet.cornerRadius = 16;
optSet.x = 0; optSet.y = fieldSet.y + fieldSet.height + 48;

// Open example
const ex = figma.createFrame();
ex.name = 'Combobox open (example)';
ex.layoutMode = 'VERTICAL';
ex.setBoundVariable('itemSpacing', V('menu/offset'));
ex.fills = [];
ex.primaryAxisSizingMode = 'AUTO';
ex.counterAxisSizingMode = 'AUTO';
page.appendChild(ex);
const field = fieldSet.children.find((n) => n.name === 'State=Focus, Size=md').createInstance();
ex.appendChild(field);
field.findOne((n) => n.name === 'Value').characters = 'an';
const panel = figma.createFrame();
panel.name = 'Listbox';
panel.layoutMode = 'VERTICAL';
panel.resize(WIDTH, 100);
panel.primaryAxisSizingMode = 'AUTO';
panel.counterAxisSizingMode = 'FIXED';
for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) panel.setBoundVariable(p, V('menu/padding'));
radius(panel, 'menu/radius');
panel.fills = [paint(V('menu/background/default'))];
panel.strokes = [paint(V('menu/border/default'))];
panel.strokeAlign = 'INSIDE';
panel.setBoundVariable('strokeWeight', V('menu/border-width'));
ex.appendChild(panel);
const styles = await figma.getLocalEffectStylesAsync();
const elev = styles.find((s) => s.name === 'elevation/md');
if (elev) await panel.setEffectStyleIdAsync(elev.id);
for (const [label, state] of [['Angola', 'Default'], ['Canada', 'Disabled'], ['Finland', 'Active'], ['France', 'Default'], ['Portugal', 'Selected']]) {
  const o = optSet.children.find((n) => n.name === `State=${state}`).createInstance();
  panel.appendChild(o);
  o.setProperties({ [pOpt]: label });
  o.layoutSizingHorizontal = 'FILL';
}
ex.x = optSet.x + optSet.width + 64; ex.y = optSet.y;

const title = figma.createText();
title.name = 'Combobox';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Combobox';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, field: fieldSet.id, option: optSet.id, example: ex.id, variants: fieldSet.children.length + optSet.children.length };
