// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Segmented control" page: the Segment set (State Default/Hover/Selected/Disabled x Size sm/md/lg,
// Label, Icon and Glyph properties) and the Segmented control set (Size sm/md/lg): a track bound to segmented/*
// holding three Segment instances (the second selected). Requires the Icon page and the synced variables.
const cap = (s) => s[0].toUpperCase() + s.slice(1);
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
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = glyphs.children.find((n) => n.name === 'Glyph/line/menu');
const tint = (inst, fg) => {
  for (const n of inst.findAll((n) => n.type === 'VECTOR')) {
    if (n.strokes.length) n.strokes = [paint(fg)];
    if (n.fills.length) n.fills = [paint(fg)];
  }
};

let page = figma.root.children.find((p) => p.name === 'Segmented control');
if (!page) { page = figma.createPage(); page.name = 'Segmented control'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Track height = control height; segment height = control height - 2 x (track padding 2 + border 1).
const HEIGHT = { sm: 32, md: 40, lg: 48 };
const segs = [];
for (const size of ['sm', 'md', 'lg']) for (const state of ['default', 'hover', 'selected', 'disabled']) {
  const fg = V(`segmented/text/${state === 'disabled' ? 'disabled' : state}`);
  const c = figma.createComponent();
  c.name = `State=${cap(state)}, Size=${size}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisAlignItems = 'CENTER';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(80, HEIGHT[size] - 6);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('segmented/icon-gap'));
  for (const p of ['paddingLeft', 'paddingRight']) c.setBoundVariable(p, V(`segmented/padding-inline/${size}`));
  radius(c, 'segmented/segment-radius');
  c.fills = state === 'selected' ? [paint(V('segmented/background/selected'))] : [];
  c.strokes = state === 'selected' ? [paint(V('segmented/border/selected'))] : [];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('segmented/border-width'));
  const icon = glyph.createInstance();
  icon.name = 'Icon';
  icon.rescale(16 / 24);
  tint(icon, fg);
  icon.visible = false;
  c.appendChild(icon);
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: 'Medium' };
  t.characters = 'Segment';
  t.setBoundVariable('fontSize', V(`segmented/font-size/${size}`));
  t.setBoundVariable('lineHeight', V(`segmented/line-height/${size}`));
  t.setBoundVariable('fontWeight', V('segmented/font-weight'));
  t.fills = [paint(fg)];
  c.appendChild(t);
  page.appendChild(c);
  segs.push(c);
}
const segSet = figma.combineAsVariants(segs, page);
segSet.name = 'Segment';
segSet.description = '<baroni-segment>. Spec: packages/components/src/atoms/baroni-segment/component.json. Use inside Segmented control. Icon-only segments need a label in code.';
const pLabel = segSet.addComponentProperty('Label', 'TEXT', 'Segment');
const pIcon = segSet.addComponentProperty('Icon', 'BOOLEAN', false);
const pGlyph = segSet.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyph.id);
for (const v of segSet.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Icon').componentPropertyReferences = { visible: pIcon, mainComponent: pGlyph };
}
let y = 32, maxW = 0;
for (const size of ['sm', 'md', 'lg']) {
  let x = 32;
  for (const state of ['Default', 'Hover', 'Selected', 'Disabled']) {
    const v = segSet.children.find((n) => n.name === `State=${state}, Size=${size}`);
    v.x = x; v.y = y; x += 136;
  }
  maxW = Math.max(maxW, x); y += HEIGHT[size] + 24;
}
segSet.resize(maxW, y);
segSet.x = 0; segSet.y = 120;
segSet.fills = [paint(V('color/background/canvas', 'Theme'))];
segSet.cornerRadius = 16;

const controls = [];
for (const size of ['sm', 'md', 'lg']) {
  const c = figma.createComponent();
  c.name = `Size=${size}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(200, HEIGHT[size]);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('height', V(`segmented/height/${size}`));
  c.setBoundVariable('itemSpacing', V('segmented/gap'));
  for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('segmented/track-padding'));
  radius(c, 'segmented/radius');
  c.fills = [paint(V('segmented/background/default'))];
  c.strokes = [paint(V('segmented/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('segmented/border-width'));
  ['Day', 'Week', 'Month'].forEach((label, i) => {
    const main = segSet.children.find((n) => n.name === `State=${i === 1 ? 'Selected' : 'Default'}, Size=${size}`);
    const inst = main.createInstance();
    inst.name = label;
    c.appendChild(inst);
    inst.setProperties({ [pLabel]: label });
  });
  page.appendChild(c);
  controls.push(c);
}
const set = figma.combineAsVariants(controls, page);
set.name = 'Segmented control';
set.description = '<baroni-segmented-control>. Spec: packages/components/src/molecules/baroni-segmented-control/component.json. Docs: https://www.neybarao.com/baroni-ds/components/segmented-control/. Swap Segment states to move the selection; exactly one is selected.';
set.layoutMode = 'VERTICAL';
set.itemSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = segSet.y + segSet.height + 48;

const title = figma.createText();
title.name = 'Segmented control';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Segmented control';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, segment: segSet.id, set: set.id, segments: segSet.children.length, sizes: set.children.length };
