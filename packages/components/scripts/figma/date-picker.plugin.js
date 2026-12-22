// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Date picker" page: a Date picker set, State (Default/Focus/Filled/Disabled/Error) x Size (sm/md/lg), with
// the field bound to input/* and the calendar button bound to date-picker/toggle/*; a Calendar day set (State:
// Default/Hover/Today/Selected/Disabled) bound to calendar/day/*; and an open example (field + popup with one month built
// from day instances). Label and Value properties on the field, Day on the day. Re-running rebuilds the page.
// Requires the Icon page (glyphs calendar, chevron-left, chevron-right, error) and synced variables.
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
for (const style of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'Geist', style });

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


let page = figma.root.children.find((p) => p.name === 'Date picker');
if (!page) { page = figma.createPage(); page.name = 'Date picker'; }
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
  c.clipsContent = false;
  c.appendChild(text('Label', 'Start date', 'Medium', 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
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
  const value = text('Value', filled ? '12/22/2026' : 'mm/dd/yyyy', 'Regular', dis ? 'input/color/text-disabled' : filled ? 'input/color/text' : 'input/color/placeholder', `input/font-size/${size}`, `input/line-height/${size}`);
  box.appendChild(value);
  value.layoutGrow = 1;
  const t = figma.createAutoLayout('HORIZONTAL', { name: 'Calendar button' });
  t.primaryAxisAlignItems = 'CENTER';
  t.counterAxisAlignItems = 'CENTER';
  t.fills = [];
  t.resize(b, b);
  t.primaryAxisSizingMode = 'FIXED';
  t.counterAxisSizingMode = 'FIXED';
  t.setBoundVariable('width', V(`date-picker/toggle/size/${size}`));
  t.setBoundVariable('height', V(`date-picker/toggle/size/${size}`));
  radius(t, 'date-picker/toggle/radius');
  t.appendChild(icon('calendar', px, V(dis ? 'input/color/text-disabled' : 'input/color/icon'), 'Icon'));
  box.appendChild(t);
  if (state === 'Error') c.appendChild(text('Error', 'Enter a valid date.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  fields.push(c);
}
const fieldSet = figma.combineAsVariants(fields, page);
fieldSet.name = 'Date picker';
fieldSet.description = '<baroni-date-picker>. Spec: packages/components/src/molecules/baroni-date-picker/component.json. Docs: https://www.neybarao.com/baroni-ds/components/date-picker/. The value is shown in the page language numeric format; the calendar button opens a popup with <baroni-calendar>.';
const pLabel = fieldSet.addComponentProperty('Label', 'TEXT', 'Start date');
const pValue = fieldSet.addComponentProperty('Value', 'TEXT', '12/22/2026');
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

// Calendar day
const DAY_STATES = ['Default', 'Hover', 'Today', 'Selected', 'Disabled'];
const days = [];
for (const state of DAY_STATES) {
  const d = figma.createComponent();
  d.name = `State=${state}`;
  d.layoutMode = 'HORIZONTAL';
  d.primaryAxisAlignItems = 'CENTER';
  d.counterAxisAlignItems = 'CENTER';
  d.resize(40, 40);
  d.primaryAxisSizingMode = 'FIXED';
  d.counterAxisSizingMode = 'FIXED';
  d.setBoundVariable('width', V('calendar/cell-size'));
  d.setBoundVariable('height', V('calendar/cell-size'));
  radius(d, 'calendar/radius');
  d.fills = state === 'Hover' ? [paint(V('calendar/day/background/hover'))] : state === 'Selected' ? [paint(V('calendar/day/background/selected'))] : [];
  if (state === 'Today') {
    d.strokes = [paint(V('calendar/day/border/today'))];
    d.strokeAlign = 'INSIDE';
    d.setBoundVariable('strokeWeight', V('calendar/today-border-width'));
  }
  const t = text('Day', '22', state === 'Selected' ? 'Medium' : 'Regular', state === 'Selected' ? 'calendar/day/text/selected' : state === 'Disabled' ? 'calendar/day/text/disabled' : 'calendar/day/text/default', 'calendar/day-font-size', 'calendar/day-line-height');
  if (state === 'Disabled') t.textDecoration = 'STRIKETHROUGH';
  d.appendChild(t);
  page.appendChild(d);
  days.push(d);
}
const daySet = figma.combineAsVariants(days, page);
daySet.name = 'Calendar day';
daySet.description = 'One day cell of <baroni-calendar> (role gridcell). Spec: packages/components/src/molecules/baroni-calendar/component.json. Today has a brand outline; days outside min/max are struck through and not selectable.';
const pDay = daySet.addComponentProperty('Day', 'TEXT', '22');
daySet.children.forEach((v, i) => { v.findOne((n) => n.name === 'Day').componentPropertyReferences = { characters: pDay }; v.x = 32 + i * 72; v.y = 32; });
daySet.resize(32 + DAY_STATES.length * 72, 104);
daySet.x = 0; daySet.y = fieldSet.y + fieldSet.height + 80;
daySet.fills = [paint(V('color/background/canvas', 'Theme'))];
daySet.cornerRadius = 16;

// Open example: field + popup with December 2026 (Sunday first), 22 selected, today = 22 is drawn as selected.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: open' });
ex.itemSpacing = 4;
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
ex.clipsContent = false;
page.appendChild(ex);
const fi = fieldSet.children.find((n) => n.name === 'State=Filled, Size=md').createInstance();
ex.appendChild(fi);
const panel = figma.createAutoLayout('VERTICAL', { name: 'Popup' });
panel.setBoundVariable('itemSpacing', V('calendar/gap'));
for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) panel.setBoundVariable(p, V('calendar/padding'));
radius(panel, 'menu/radius');
panel.fills = [paint(V('menu/background/default'))];
panel.strokes = [paint(V('menu/border/default'))];
panel.strokeAlign = 'INSIDE';
panel.setBoundVariable('strokeWeight', V('menu/border-width'));
ex.appendChild(panel);
const styles = await figma.getLocalEffectStylesAsync();
const elev = styles.find((s) => s.name === 'elevation/md');
if (elev) await panel.setEffectStyleIdAsync(elev.id);
const header = figma.createAutoLayout('HORIZONTAL', { name: 'Header' });
header.counterAxisAlignItems = 'CENTER';
header.primaryAxisAlignItems = 'SPACE_BETWEEN';
header.fills = [];
panel.appendChild(header);
header.layoutSizingHorizontal = 'FILL';
const nav = (g, name) => {
  const n = figma.createAutoLayout('HORIZONTAL', { name });
  n.primaryAxisAlignItems = 'CENTER';
  n.counterAxisAlignItems = 'CENTER';
  n.fills = [];
  n.resize(32, 32);
  n.primaryAxisSizingMode = 'FIXED';
  n.counterAxisSizingMode = 'FIXED';
  n.setBoundVariable('width', V('calendar/nav-size'));
  n.setBoundVariable('height', V('calendar/nav-size'));
  radius(n, 'calendar/radius');
  n.appendChild(icon(g, 20, V('calendar/nav/icon/default'), 'Icon'));
  return n;
};
header.appendChild(nav('chevron-left', 'Previous month'));
header.appendChild(text('Title', 'December 2026', 'SemiBold', 'calendar/text/title', 'calendar/title-font-size', 'calendar/title-line-height'));
header.appendChild(nav('chevron-right', 'Next month'));
const row = (name) => { const r = figma.createAutoLayout('HORIZONTAL', { name }); r.fills = []; panel.appendChild(r); return r; };
const wk = row('Weekdays');
for (const w of ['S', 'M', 'T', 'W', 'T', 'F', 'S']) {
  const c = figma.createAutoLayout('HORIZONTAL', { name: 'Weekday' });
  c.primaryAxisAlignItems = 'CENTER';
  c.fills = [];
  c.resize(40, 16);
  c.primaryAxisSizingMode = 'FIXED';
  c.setBoundVariable('width', V('calendar/cell-size'));
  c.appendChild(text('Name', w, 'Medium', 'calendar/text/weekday', 'calendar/weekday-font-size', 'calendar/weekday-line-height'));
  wk.appendChild(c);
}
const dayComp = (s) => daySet.children.find((n) => n.name === `State=${s}`);
// December 1, 2026 is a Tuesday: two empty cells first.
let r;
for (let i = 0; i < 35; i++) {
  if (i % 7 === 0) r = row('Week');
  const n = i - 1;
  const inst = dayComp(n === 22 ? 'Selected' : 'Default').createInstance();
  if (n < 1 || n > 31) inst.opacity = 0;
  else inst.setProperties({ [pDay]: String(n) });
  r.appendChild(inst);
}
ex.x = 0; ex.y = daySet.y + daySet.height + 80;

const title = figma.createText();
title.name = 'Date picker';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Date picker';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: fieldSet.id, daySet: daySet.id, example: ex.id, variants: fieldSet.children.length + daySet.children.length };
