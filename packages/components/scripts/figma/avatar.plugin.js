// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Avatar" page: the Avatar set (Type = Image, Initials, Icon × Size xs–xl × Shape) bound to avatar/*
// variables, with an Initials text property, and an "Avatar group" set (Size sm, md, lg × Overflow) made of
// Avatar instances. Requires the Icon page (Glyph/line/profile) and synced variables.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const tint = (node, v) => { for (const n of node.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(v)]; if (n.fills.length) n.fills = [paint(v)]; } };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const profile = glyphs.children.find((n) => n.name === 'Glyph/line/profile') || glyphs.children.find((n) => n.name === 'Glyph/line/info');

let page = figma.root.children.find((p) => p.name === 'Avatar');
if (!page) { page = figma.createPage(); page.name = 'Avatar'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const PX = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };
const ICON_PX = { xs: 16, sm: 16, md: 24, lg: 32, xl: 40 };
// Placeholder photo (same drawing as the docs sample). Replace it with an image fill.
const PHOTO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2f6f73"/><circle cx="32" cy="26" r="12" fill="#f2d7b6"/><path d="M10 64c2-14 11-22 22-22s20 8 22 22z" fill="#f2d7b6"/></svg>';

const parts = new Map();
const comps = [];
for (const type of ['image', 'initials', 'icon']) {
  for (const size of Object.keys(PX)) {
    for (const shape of ['circle', 'square']) {
      const c = figma.createComponent();
      c.name = `Type=${cap(type)}, Size=${size}, Shape=${cap(shape)}`;
      c.layoutMode = 'HORIZONTAL';
      c.primaryAxisAlignItems = 'CENTER';
      c.counterAxisAlignItems = 'CENTER';
      c.primaryAxisSizingMode = 'FIXED';
      c.counterAxisSizingMode = 'FIXED';
      c.resize(PX[size], PX[size]);
      c.setBoundVariable('width', V(`avatar/size/${size}`));
      c.setBoundVariable('height', V(`avatar/size/${size}`));
      c.clipsContent = true;
      for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V(`avatar/radius/${shape}`));
      c.fills = [paint(V('avatar/background/default'))];
      const rec = { type };
      if (type === 'image') {
        const img = figma.createNodeFromSvg(PHOTO);
        img.name = 'Image';
        img.rescale(PX[size] / 64);
        c.appendChild(img);
        img.layoutPositioning = 'ABSOLUTE';
        img.x = 0; img.y = 0;
        img.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
      } else if (type === 'initials') {
        const t = figma.createText();
        t.name = 'Initials';
        t.fontName = { family: 'Geist', style: 'SemiBold' };
        t.characters = 'AS';
        t.setBoundVariable('fontSize', V(`avatar/font-size/${size}`));
        t.setBoundVariable('fontWeight', V('avatar/font-weight'));
        t.lineHeight = { unit: 'PERCENT', value: 100 };
        t.fills = [paint(V('avatar/text/default'))];
        c.appendChild(t);
        rec.text = t;
      } else {
        const icon = profile.createInstance();
        icon.name = 'Icon';
        icon.rescale(ICON_PX[size] / 24);
        tint(icon, V('avatar/text/default'));
        c.appendChild(icon);
      }
      page.appendChild(c);
      parts.set(c.id, rec);
      comps.push(c);
    }
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Avatar';
set.description = '<baroni-avatar>. Spec: packages/components/src/atoms/baroni-avatar/component.json. Docs: https://www.neybarao.com/baroni-ds/components/avatar/. Image: replace the placeholder with an image fill. Initials: first letter of the first and last names. Icon: shown when there is no image and no name.';
const pI = set.addComponentProperty('Initials', 'TEXT', 'AS');
for (const c of set.children) { const r = parts.get(c.id); if (r.text) r.text.componentPropertyReferences = { characters: pI }; }
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.counterAxisAlignItems = 'CENTER';
set.itemSpacing = 24;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.resize(32 * 2 + 10 * 64 + 9 * 24, set.height);
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Avatar group: overlapping instances with a ring in the canvas color.
const variantOf = (type, size) => set.children.find((n) => n.name === `Type=${cap(type)}, Size=${size}, Shape=Circle`);
const groups = [];
for (const size of ['sm', 'md', 'lg']) {
  for (const overflow of [false, true]) {
    const g = figma.createComponent();
    g.name = `Size=${size}, Overflow=${overflow ? 'True' : 'False'}`;
    g.layoutMode = 'HORIZONTAL';
    g.counterAxisAlignItems = 'CENTER';
    g.primaryAxisSizingMode = 'AUTO';
    g.counterAxisSizingMode = 'AUTO';
    g.itemSpacing = { xs: -4, sm: -4, md: -8, lg: -8, xl: -8 }[size];
    g.fills = [];
    g.clipsContent = false;
    const people = overflow ? ['image', 'BL', 'CD', '+3'] : ['image', 'BL', 'CD', 'DR'];
    for (const p of people) {
      const inst = variantOf(p === 'image' ? 'image' : 'initials', size).createInstance();
      if (p !== 'image') inst.setProperties({ [pI]: p });
      inst.strokes = [paint(V('avatar/ring/color'))];
      inst.strokeAlign = 'OUTSIDE';
      inst.setBoundVariable('strokeWeight', V('avatar/ring/width'));
      g.appendChild(inst);
    }
    page.appendChild(g);
    groups.push(g);
  }
}
const gset = figma.combineAsVariants(groups, page);
gset.name = 'Avatar group';
gset.description = '<baroni-avatar-group>. Spec: packages/components/src/molecules/baroni-avatar-group/component.json. Each avatar overlaps the previous one by a quarter of its size; Overflow shows a "+N" avatar (max in code). The ring uses avatar/ring/color (canvas); change it to the surface behind the group.';
gset.layoutMode = 'VERTICAL';
gset.itemSpacing = 24;
gset.paddingLeft = gset.paddingRight = gset.paddingTop = gset.paddingBottom = 32;
gset.primaryAxisSizingMode = 'AUTO';
gset.counterAxisSizingMode = 'AUTO';
gset.fills = [paint(V('color/background/canvas', 'Theme'))];
gset.cornerRadius = 16;
gset.x = 0; gset.y = set.y + set.height + 80;

const title = figma.createText();
title.name = 'Avatar';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Avatar';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, group: gset.id, groupVariants: gset.children.length };
