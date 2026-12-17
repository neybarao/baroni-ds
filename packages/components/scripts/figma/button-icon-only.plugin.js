// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Adds the `Icon only` variant property to the Button set (18:574): existing variants become
// `Icon only=False`; every non-link variant is cloned as `Icon only=True` (square, no padding,
// label hidden, start icon shown), like `<baroni-button icon-only>`. Safe to re-run: clones are rebuilt.
const page = figma.root.children.find((p) => p.name === 'Button');
await figma.setCurrentPageAsync(page);
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
const set = page.children.find((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const C = (name) => all.find((x) => x.name === name && colName[x.variableCollectionId] === 'Component');

for (const v of [...set.children]) if (v.name.includes('Icon only=True')) v.remove();
for (const v of set.children) if (!v.name.includes('Icon only=')) v.name += ', Icon only=False';

const base = set.children.filter((v) => !v.name.includes('Variant=Link'));
const bottom = Math.max(...set.children.map((v) => v.y + v.height));
const SIZES = ['sm', 'md', 'lg'];
let made = 0;
for (const v of base) {
  const size = v.name.match(/Size=(\w+)/)[1];
  const c = v.clone();
  set.appendChild(c);
  c.name = v.name.replace('Icon only=False', 'Icon only=True');
  c.setBoundVariable('paddingLeft', null);
  c.setBoundVariable('paddingRight', null);
  c.paddingLeft = c.paddingRight = 0;
  c.primaryAxisSizingMode = 'FIXED';
  c.resize(c.height, c.height);
  c.setBoundVariable('width', C(`button/height/${size}`));
  const label = c.findOne((n) => n.name === 'Label');
  label.visible = false;
  label.componentPropertyReferences = { characters: label.componentPropertyReferences?.characters };
  const icon = c.findOne((n) => n.name === 'Icon start');
  const swap = icon.componentPropertyReferences?.mainComponent;
  icon.componentPropertyReferences = swap ? { mainComponent: swap } : {};
  icon.visible = true;
  const end = c.findOne((n) => n.name === 'Icon end');
  end.componentPropertyReferences = {};
  end.visible = false;
  if (c.name.includes('State=Loading')) icon.opacity = 0; // the spinner replaces the icon
  for (const ring of c.findAll((n) => n.name === 'Focus ring' || n.name === 'Spinner')) {
    if (ring.name === 'Focus ring') { ring.x = -2; ring.y = -2; ring.resize(c.width + 4, c.height + 4); }
    else { ring.x = (c.width - ring.width) / 2; ring.y = (c.height - ring.height) / 2; }
  }
  made++;
}
// Lay the icon-only variants out below the existing grid: one row per size, variants x states across.
const clones = set.children.filter((v) => v.name.includes('Icon only=True'));
let y = bottom + 64;
for (const size of SIZES) {
  let x = 32;
  const row = clones.filter((v) => v.name.includes(`Size=${size}`));
  for (const v of row) { v.x = x; v.y = y; x += v.width + 16; }
  y += Math.max(...row.map((v) => v.height)) + 24;
}
set.resize(Math.max(set.width, ...clones.map((v) => v.x + v.width + 32)), y + 8);
return { set: set.id, iconOnly: made, total: set.children.length, props: Object.keys(set.componentPropertyDefinitions) };
