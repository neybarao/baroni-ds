// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Progress" page: the Progress set (Variant × Size × Value, including Indeterminate) bound to progress/*
// variables, with Label, Show label and Show value properties, and the Spinner set (Size xs–xl).
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });

let page = figma.root.children.find((p) => p.name === 'Progress');
if (!page) { page = figma.createPage(); page.name = 'Progress'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const W = 320;
const text = (name, chars, style, color) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V('progress/font-size'));
  t.setBoundVariable('lineHeight', V('progress/line-height'));
  if (style === 'Medium') t.setBoundVariable('fontWeight', V('progress/font-weight'));
  t.fills = [paint(V(color))];
  return t;
};
const parts = new Map();
const comps = [];
for (const variant of ['brand', 'success', 'warning', 'danger']) {
  for (const size of ['sm', 'md']) {
    for (const value of ['0', '25', '50', '75', '100', 'Indeterminate']) {
      const c = figma.createComponent();
      c.name = `Variant=${cap(variant)}, Size=${size}, Value=${value}`;
      c.layoutMode = 'VERTICAL';
      c.resize(W, 40);
      c.primaryAxisSizingMode = 'AUTO';
      c.counterAxisSizingMode = 'FIXED';
      c.setBoundVariable('itemSpacing', V('progress/gap'));
      c.fills = [];
      const header = figma.createAutoLayout('HORIZONTAL', { name: 'Header' });
      header.fills = [];
      header.primaryAxisAlignItems = 'SPACE_BETWEEN';
      const label = text('Label', 'Uploading report.pdf', 'Medium', 'progress/text/default');
      const val = text('Value', value === 'Indeterminate' ? '' : `${value}%`, 'Regular', 'progress/text/value');
      header.appendChild(label);
      header.appendChild(val);
      c.appendChild(header);
      header.layoutSizingHorizontal = 'FILL';
      const track = figma.createFrame();
      track.name = 'Track';
      track.resize(W, size === 'sm' ? 4 : 8);
      track.setBoundVariable('height', V(`progress/height/${size}`));
      track.fills = [paint(V('progress/color/track'))];
      for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) track.setBoundVariable(r, V('progress/radius'));
      track.clipsContent = true;
      c.appendChild(track);
      track.layoutSizingHorizontal = 'FILL';
      const pct = value === 'Indeterminate' ? 0.4 : Number(value) / 100;
      if (pct > 0) {
        const fill = figma.createRectangle();
        fill.name = 'Fill';
        fill.resize(Math.max(1, W * pct), size === 'sm' ? 4 : 8);
        fill.x = value === 'Indeterminate' ? W * 0.3 : 0;
        fill.y = 0;
        fill.fills = [paint(V(`progress/color/${variant}`))];
        for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) fill.setBoundVariable(r, V('progress/radius'));
        fill.constraints = { horizontal: 'SCALE', vertical: 'STRETCH' };
        track.appendChild(fill);
      }
      page.appendChild(c);
      parts.set(c.id, { header, label, val });
      comps.push(c);
    }
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Progress';
set.description = '<baroni-progress>. Spec: packages/components/src/atoms/baroni-progress/component.json. Docs: https://www.neybarao.com/baroni-ds/components/progress/. Value=Indeterminate is a still frame of the sliding fill. Always keep a label (hide it with Show label off; it stays the accessible name in code).';
const pL = set.addComponentProperty('Label', 'TEXT', 'Uploading report.pdf');
const pSL = set.addComponentProperty('Show label', 'BOOLEAN', true);
const pSV = set.addComponentProperty('Show value', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.label.componentPropertyReferences = { characters: pL, visible: pSL };
  r.val.componentPropertyReferences = { visible: pSV };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 32;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.resize(64 + 6 * W + 5 * 32, set.height);
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Spinner: a track ring and a quarter arc.
const PX = { xs: 16, sm: 20, md: 24, lg: 32, xl: 40 };
const spinners = Object.entries(PX).map(([size, px]) => {
  const c = figma.createComponent();
  c.name = `Size=${size}`;
  c.resize(px, px);
  c.setBoundVariable('width', V(`progress/spinner/size/${size}`));
  c.setBoundVariable('height', V(`progress/spinner/size/${size}`));
  c.fills = [];
  for (const [name, color, arc] of [['Track', 'progress/color/track', null], ['Arc', 'progress/color/brand', { startingAngle: -Math.PI * 3 / 4, endingAngle: -Math.PI / 4, innerRadius: 1 }]]) {
    const e = figma.createEllipse();
    e.name = name;
    e.resize(px, px);
    e.fills = [];
    e.strokes = [paint(V(color))];
    e.strokeAlign = 'INSIDE';
    e.setBoundVariable('strokeWeight', V('progress/spinner/width'));
    if (arc) e.arcData = arc;
    e.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    c.appendChild(e);
  }
  page.appendChild(c);
  return c;
});
const sset = figma.combineAsVariants(spinners, page);
sset.name = 'Spinner';
sset.description = '<baroni-spinner>. Spec: packages/components/src/atoms/baroni-spinner/component.json. Turns in code (still frame here). Default accessible name "Loading".';
sset.layoutMode = 'HORIZONTAL';
sset.counterAxisAlignItems = 'CENTER';
sset.itemSpacing = 32;
sset.paddingLeft = sset.paddingRight = sset.paddingTop = sset.paddingBottom = 32;
sset.primaryAxisSizingMode = 'AUTO';
sset.counterAxisSizingMode = 'AUTO';
sset.fills = [paint(V('color/background/canvas', 'Theme'))];
sset.cornerRadius = 16;
sset.x = 0; sset.y = set.y + set.height + 80;

const title = figma.createText();
title.name = 'Progress';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Progress';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, spinner: sset.id };
