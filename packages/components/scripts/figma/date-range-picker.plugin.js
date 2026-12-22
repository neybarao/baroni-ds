// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Adds to the "Date picker" page (run after date-picker.plugin.js, which rebuilds that page): a Date range picker set,
// State (Default/Focus/Filled/Disabled/Error) at size md with start and end texts and the calendar button; a Calendar
// range day set (Range start, In range, Range end) bound to calendar/day/*; and an open range example built from
// Calendar day and range day instances. Re-running replaces only these three nodes.
// Requires the Calendar day set (date-picker.plugin.js), the Icon page (calendar, chevron-left/right) and synced variables.
const STATES = ['Default', 'Focus', 'Filled', 'Disabled', 'Error'];
const WIDTH = 320;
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
const icon = (name, px, color, nodeName) => {
  const i = glyphs.children.find((n) => n.name === `Glyph/line/${name}`).createInstance();
  i.name = nodeName;
  i.rescale(px / 24);
  for (const n of i.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(color)]; if (n.fills.length) n.fills = [paint(color)]; }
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
const page = figma.root.children.find((p) => p.name === 'Date picker');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => ['Date range picker', 'Calendar range day', 'Example: range'].includes(n.name))) n.remove();
const daySet = page.children.find((n) => n.type === 'COMPONENT_SET' && n.name === 'Calendar day');
const pDay = Object.keys(daySet.componentPropertyDefinitions).find((k) => k.startsWith('Day'));
const right = Math.max(...page.children.map((n) => n.x + n.width));
const canvas = (n) => { n.fills = [paint(V('color/background/canvas', 'Theme'))]; n.cornerRadius = 16; };

// Field
const fields = [];
for (const state of STATES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH, 80);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.clipsContent = false;
  c.appendChild(text('Label', 'Stay', 'Medium', 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
  const box = figma.createFrame();
  box.name = 'Field';
  box.layoutMode = 'HORIZONTAL';
  box.counterAxisAlignItems = 'CENTER';
  box.resize(WIDTH, 40);
  box.counterAxisSizingMode = 'FIXED';
  box.setBoundVariable('height', V('input/height/md'));
  box.setBoundVariable('itemSpacing', V('input/gap'));
  for (const p of ['paddingLeft', 'paddingRight']) box.setBoundVariable(p, V('input/padding-inline/md'));
  radius(box, 'input/radius');
  box.fills = [paint(V(dis ? 'input/color/background-disabled' : 'input/color/background'))];
  box.strokes = [paint(V(state === 'Error' ? 'input/color/border-invalid' : state === 'Focus' ? 'input/color/border-focus' : 'input/color/border'))];
  box.strokeAlign = 'INSIDE';
  box.setBoundVariable('strokeWeight', V('input/border-width'));
  box.clipsContent = false;
  c.appendChild(box);
  box.layoutSizingHorizontal = 'FILL';
  if (state === 'Focus') {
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
  const filled = state !== 'Default' && state !== 'Focus';
  const color = dis ? 'input/color/text-disabled' : filled ? 'input/color/text' : 'input/color/placeholder';
  box.appendChild(text('Start', filled ? '12/22/2026' : 'mm/dd/yyyy', 'Regular', color, 'input/font-size/md', 'input/line-height/md'));
  box.appendChild(text('Separator', '–', 'Regular', 'input/color/placeholder', 'input/font-size/md', 'input/line-height/md'));
  const end = text('End', filled ? '12/27/2026' : 'mm/dd/yyyy', 'Regular', color, 'input/font-size/md', 'input/line-height/md');
  box.appendChild(end);
  end.layoutGrow = 1;
  const t = figma.createAutoLayout('HORIZONTAL', { name: 'Calendar button' });
  t.primaryAxisAlignItems = 'CENTER';
  t.counterAxisAlignItems = 'CENTER';
  t.fills = [];
  t.resize(24, 24);
  t.primaryAxisSizingMode = 'FIXED';
  t.counterAxisSizingMode = 'FIXED';
  t.setBoundVariable('width', V('date-picker/toggle/size/md'));
  t.setBoundVariable('height', V('date-picker/toggle/size/md'));
  radius(t, 'date-picker/toggle/radius');
  t.appendChild(icon('calendar', 20, V(dis ? 'input/color/text-disabled' : 'input/color/icon'), 'Icon'));
  box.appendChild(t);
  if (state === 'Error') c.appendChild(text('Error', 'The end date must be on or after the start date.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  fields.push(c);
}
const fieldSet = figma.combineAsVariants(fields, page);
fieldSet.name = 'Date range picker';
fieldSet.description = '<baroni-date-range-picker>. Spec: packages/components/src/molecules/baroni-date-range-picker/component.json. Docs: https://www.neybarao.com/baroni-ds/components/date-range-picker/. Start and end inputs in one field; the calendar opens in range mode (first click start, second end).';
const pLabel = fieldSet.addComponentProperty('Label', 'TEXT', 'Stay');
for (const v of fieldSet.children) v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
let x = 32;
for (const state of STATES) { const v = fieldSet.children.find((n) => n.name === `State=${state}`); v.x = x; v.y = 32; x += WIDTH + 40; }
fieldSet.resize(32 + STATES.length * (WIDTH + 40), 32 + Math.max(...fieldSet.children.map((n) => n.height)) + 32);
canvas(fieldSet);
fieldSet.x = right + 120; fieldSet.y = 120;

// Range days
const kinds = ['Range start', 'In range', 'Range end'];
const rdays = kinds.map((k) => {
  const d = figma.createComponent();
  d.name = `State=${k}`;
  d.layoutMode = 'HORIZONTAL';
  d.primaryAxisAlignItems = 'CENTER';
  d.counterAxisAlignItems = 'CENTER';
  d.resize(40, 40);
  d.primaryAxisSizingMode = 'FIXED';
  d.counterAxisSizingMode = 'FIXED';
  d.setBoundVariable('width', V('calendar/cell-size'));
  d.setBoundVariable('height', V('calendar/cell-size'));
  radius(d, 'calendar/radius');
  const mid = k === 'In range';
  d.fills = [paint(V(mid ? 'calendar/day/background/range' : 'calendar/day/background/selected'))];
  d.appendChild(text('Day', '24', mid ? 'Regular' : 'Medium', mid ? 'calendar/day/text/range' : 'calendar/day/text/selected', 'calendar/day-font-size', 'calendar/day-line-height'));
  page.appendChild(d);
  return d;
});
const rset = figma.combineAsVariants(rdays, page);
rset.name = 'Calendar range day';
rset.description = 'Day cells of <baroni-calendar selection="range">: the start and the end keep the brand fill; days between them are tinted. All of them have aria-selected.';
const pR = rset.addComponentProperty('Day', 'TEXT', '24');
rset.children.forEach((v, i) => { v.findOne((n) => n.name === 'Day').componentPropertyReferences = { characters: pR }; v.x = 32 + i * 72; v.y = 32; });
rset.resize(32 + kinds.length * 72, 104);
canvas(rset);
rset.x = fieldSet.x; rset.y = fieldSet.y + fieldSet.height + 80;

// Open example: December 2026, 22-27 selected.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: range' });
ex.itemSpacing = 4;
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
canvas(ex);
ex.clipsContent = false;
page.appendChild(ex);
ex.appendChild(fieldSet.children.find((n) => n.name === 'State=Filled').createInstance());
const panel = figma.createAutoLayout('VERTICAL', { name: 'Popup' });
panel.setBoundVariable('itemSpacing', V('calendar/gap'));
for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) panel.setBoundVariable(p, V('calendar/padding'));
radius(panel, 'menu/radius');
panel.fills = [paint(V('menu/background/default'))];
panel.strokes = [paint(V('menu/border/default'))];
panel.strokeAlign = 'INSIDE';
panel.setBoundVariable('strokeWeight', V('menu/border-width'));
ex.appendChild(panel);
const elev = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/md');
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
let r;
for (let i = 0; i < 35; i++) {
  if (i % 7 === 0) r = row('Week');
  const n = i - 1;
  const kind = n === 22 ? 'Range start' : n === 27 ? 'Range end' : n > 22 && n < 27 ? 'In range' : null;
  const inst = kind ? rset.children.find((v) => v.name === `State=${kind}`).createInstance() : daySet.children.find((v) => v.name === 'State=Default').createInstance();
  if (n < 1 || n > 31) inst.opacity = 0;
  else inst.setProperties({ [kind ? pR : pDay]: String(n) });
  r.appendChild(inst);
}
ex.x = fieldSet.x; ex.y = rset.y + rset.height + 80;
await ex.screenshot();
return { page: page.id, set: fieldSet.id, rangeDay: rset.id, example: ex.id, variants: fieldSet.children.length + rset.children.length };
