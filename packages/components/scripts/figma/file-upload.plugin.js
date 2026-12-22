// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "File upload" page: the **File upload item** set (State Default/Error, bound to file-upload/item/*)
// and the **File upload** set (State Default/Dragging/Disabled/Error, bound to file-upload/dropzone/*, button/* and
// input/*), with Label and Show list properties; the list holds two item instances. Re-running rebuilds the page.
// Requires the Icon page glyphs cloud-upload, document, error and close (icon-glyphs-m4.plugin.js) and synced variables.
const WIDTH = 400;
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
const pad = (n, sides, v) => { for (const s of sides) n.setBoundVariable(s, V(v)); };
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Geist', style });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const icon = (name, px, color, nodeName) => {
  const g = glyphs.children.find((n) => n.name === `Glyph/line/${name}`);
  if (!g) throw new Error(`missing glyph ${name}`);
  const i = g.createInstance();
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

let page = figma.root.children.find((p) => p.name === 'File upload');
if (!page) { page = figma.createPage(); page.name = 'File upload'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Item
const items = [];
for (const state of ['Default', 'Error']) {
  const err = state === 'Error';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(WIDTH, 52);
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('itemSpacing', V('file-upload/item/gap'));
  pad(c, ['paddingTop', 'paddingBottom'], 'file-upload/item/padding-block');
  pad(c, ['paddingLeft', 'paddingRight'], 'file-upload/item/padding-inline');
  radius(c, 'file-upload/item/radius');
  c.fills = [paint(V('file-upload/item/background/default'))];
  c.strokes = [paint(V(err ? 'file-upload/item/border/invalid' : 'file-upload/item/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('file-upload/item/border-width'));
  c.appendChild(icon(err ? 'error' : 'document', 20, V(err ? 'file-upload/item/icon/error' : 'file-upload/item/icon/default'), 'Icon'));
  const info = figma.createAutoLayout('VERTICAL', { name: 'Info' });
  info.fills = [];
  c.appendChild(info);
  info.layoutGrow = 1;
  const name = text('Name', err ? 'raw-footage.mov' : 'annual-report-2026.pdf', 'Medium', 'file-upload/item/text/name', 'file-upload/item/name-font-size', 'file-upload/item/name-line-height');
  info.appendChild(name);
  info.appendChild(text('Meta', err ? 'File type not accepted.' : '2.4 MB', 'Regular', err ? 'file-upload/item/text/error' : 'file-upload/item/text/meta', 'file-upload/item/meta-font-size', 'file-upload/item/meta-line-height'));
  const rm = figma.createAutoLayout('HORIZONTAL', { name: 'Remove' });
  rm.primaryAxisAlignItems = 'CENTER';
  rm.counterAxisAlignItems = 'CENTER';
  rm.fills = [];
  rm.resize(32, 32);
  rm.primaryAxisSizingMode = 'FIXED';
  rm.counterAxisSizingMode = 'FIXED';
  rm.setBoundVariable('width', V('file-upload/item/remove-size'));
  rm.setBoundVariable('height', V('file-upload/item/remove-size'));
  radius(rm, 'file-upload/item/radius');
  rm.appendChild(icon('close', 20, V('file-upload/item/icon/default'), 'Close'));
  c.appendChild(rm);
  page.appendChild(c);
  items.push(c);
}
const itemSet = figma.combineAsVariants(items, page);
itemSet.name = 'File upload item';
itemSet.description = 'One file in the baroni-file-upload list: icon, name, size (or the reason it was refused) and a remove button named "Remove <file name>".';
const pName = itemSet.addComponentProperty('Name', 'TEXT', 'annual-report-2026.pdf');
const pMeta = itemSet.addComponentProperty('Meta', 'TEXT', '2.4 MB');
for (const v of itemSet.children) {
  v.findOne((n) => n.name === 'Name').componentPropertyReferences = { characters: pName };
  v.findOne((n) => n.name === 'Meta').componentPropertyReferences = { characters: pMeta };
}
itemSet.layoutMode = 'VERTICAL';
itemSet.itemSpacing = 16;
for (const s of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) itemSet[s] = 32;
itemSet.primaryAxisSizingMode = 'AUTO';
itemSet.counterAxisSizingMode = 'AUTO';
itemSet.fills = [paint(V('color/background/canvas', 'Theme'))];
itemSet.cornerRadius = 16;

// Field
const ZONE = {
  Default: { bg: 'default', border: 'default', text: 'default' },
  Dragging: { bg: 'dragging', border: 'dragging', text: 'default' },
  Disabled: { bg: 'disabled', border: 'disabled', text: 'disabled' },
  Error: { bg: 'default', border: 'invalid', text: 'default' },
};
const fields = [];
for (const [state, z] of Object.entries(ZONE)) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH, 200);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.appendChild(text('Label', 'Attachments', 'Medium', dis ? 'input/color/text-disabled' : 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
  const zone = figma.createAutoLayout('VERTICAL', { name: 'Dropzone' });
  zone.counterAxisAlignItems = 'CENTER';
  zone.setBoundVariable('itemSpacing', V('file-upload/dropzone/gap'));
  pad(zone, ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'], 'file-upload/dropzone/padding');
  radius(zone, 'file-upload/dropzone/radius');
  zone.fills = [paint(V(`file-upload/dropzone/background/${z.bg}`))];
  zone.strokes = [paint(V(`file-upload/dropzone/border/${z.border}`))];
  zone.strokeAlign = 'INSIDE';
  zone.dashPattern = [4, 4];
  zone.setBoundVariable('strokeWeight', V('file-upload/dropzone/border-width'));
  c.appendChild(zone);
  zone.layoutSizingHorizontal = 'FILL';
  zone.appendChild(icon('cloud-upload', 32, V(dis ? 'file-upload/dropzone/text/disabled' : 'file-upload/dropzone/icon/default'), 'Icon'));
  zone.appendChild(text('Prompt', 'Drag files here or', 'Regular', `file-upload/dropzone/text/${z.text}`, 'file-upload/dropzone/font-size', 'file-upload/dropzone/line-height'));
  const btn = figma.createAutoLayout('HORIZONTAL', { name: 'Choose button' });
  btn.counterAxisAlignItems = 'CENTER';
  btn.primaryAxisSizingMode = 'AUTO';
  btn.counterAxisSizingMode = 'FIXED';
  btn.resize(100, 32);
  btn.setBoundVariable('height', V('button/height/sm'));
  pad(btn, ['paddingLeft', 'paddingRight'], 'button/padding-inline/sm');
  radius(btn, 'button/radius');
  btn.fills = [paint(V(dis ? 'button/disabled/background' : 'button/secondary/background/default'))];
  btn.strokes = [paint(V(dis ? 'button/disabled/border' : 'button/secondary/border/default'))];
  btn.strokeAlign = 'INSIDE';
  btn.setBoundVariable('strokeWeight', V('button/border-width'));
  btn.appendChild(text('Button label', 'Choose files', 'Medium', dis ? 'button/disabled/text' : 'button/secondary/text/default', 'button/font-size/sm', 'button/line-height/sm'));
  zone.appendChild(btn);
  const list = figma.createAutoLayout('VERTICAL', { name: 'List' });
  list.fills = [];
  list.setBoundVariable('itemSpacing', V('file-upload/list-gap'));
  c.appendChild(list);
  list.layoutSizingHorizontal = 'FILL';
  for (const st of ['Default', 'Error']) {
    const i = itemSet.children.find((n) => n.name === `State=${st}`).createInstance();
    list.appendChild(i);
    i.layoutSizingHorizontal = 'FILL';
    if (st === 'Error') i.setProperties({ [pName]: 'raw-footage.mov', [pMeta]: 'File type not accepted.' });
  }
  if (state === 'Error') {
    const e = figma.createAutoLayout('HORIZONTAL', { name: 'Error' });
    e.fills = [];
    e.setBoundVariable('itemSpacing', V('input/gap'));
    e.appendChild(icon('error', 20, V('input/color/error'), 'Error icon'));
    e.appendChild(text('Error text', 'Upload at least one file.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
    c.appendChild(e);
  } else c.appendChild(text('Help text', 'Images or PDF, up to 5 MB each.', 'Regular', dis ? 'input/color/text-disabled' : 'input/color/help', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  fields.push(c);
}
const set = figma.combineAsVariants(fields, page);
set.name = 'File upload';
set.description = '<baroni-file-upload>. Spec: packages/components/src/molecules/baroni-file-upload/component.json. Docs: https://www.neybarao.com/baroni-ds/components/file-upload/. Dragging = files held over the zone. Refused files stay in the list with the reason.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Attachments');
const pList = set.addComponentProperty('Show list', 'BOOLEAN', true);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'List').componentPropertyReferences = { visible: pList };
}
set.layoutMode = 'HORIZONTAL';
set.itemSpacing = 40;
for (const s of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) set[s] = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.counterAxisAlignItems = 'MIN';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;
itemSet.x = 0; itemSet.y = set.y + set.height + 48;

const title = figma.createText();
title.name = 'File upload';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'File upload';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, item: itemSet.id, variants: set.children.length + itemSet.children.length };
