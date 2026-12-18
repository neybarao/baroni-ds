// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Tooltip" page: the Tooltip component (the bubble only; placement and flipping
// happen in code), bound to the tooltip/* variables, plus an example next to a button.
// Property: Text. Re-running rebuilds the page. Requires the Button page and synced variables.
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

const buttonPage = figma.root.children.find((p) => p.name === 'Button');
await buttonPage.loadAsync();
const buttonSet = buttonPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const secondary = buttonSet.children.find((n) => n.name.includes('Variant=Secondary') && n.name.includes('State=Default') && n.name.includes('Size=md') && !n.name.includes('Icon only=True'));
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/sm');

let page = figma.root.children.find((p) => p.name === 'Tooltip');
if (!page) { page = figma.createPage(); page.name = 'Tooltip'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const c = figma.createComponent();
c.name = 'Tooltip';
c.layoutMode = 'HORIZONTAL';
c.primaryAxisSizingMode = 'AUTO';
c.counterAxisSizingMode = 'AUTO';
for (const p of ['paddingLeft', 'paddingRight']) c.setBoundVariable(p, V('tooltip/padding-inline'));
for (const p of ['paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('tooltip/padding-block'));
for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('tooltip/radius'));
c.fills = [paint(V('tooltip/background/default'))];
if (elevation) await c.setEffectStyleIdAsync(elevation.id);
const t = figma.createText();
t.name = 'Text';
t.fontName = { family: 'Geist', style: 'Medium' };
t.characters = 'Copy link';
t.setBoundVariable('fontSize', V('tooltip/font-size'));
t.setBoundVariable('lineHeight', V('tooltip/line-height'));
t.setBoundVariable('fontWeight', V('tooltip/font-weight'));
t.fills = [paint(V('tooltip/text/default'))];
c.appendChild(t);
page.appendChild(c);
const pText = c.addComponentProperty('Text', 'TEXT', 'Copy link');
t.componentPropertyReferences = { characters: pText };
c.description = '<baroni-tooltip>. Spec: packages/components/src/atoms/baroni-tooltip/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tooltip/. The bubble only: in code it opens on hover and focus, sits tooltip/offset away from the trigger and flips when there is no room.';
c.x = 0; c.y = 120;

// Example: tooltip above a button, tooltip/offset (8px) apart.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: top placement' });
ex.counterAxisAlignItems = 'CENTER';
ex.setBoundVariable('itemSpacing', V('tooltip/offset'));
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
const inst = c.createInstance();
inst.setProperties({ [pText]: 'Saved 2 minutes ago' });
ex.appendChild(inst);
if (secondary) ex.appendChild(secondary.createInstance());
page.appendChild(ex);
ex.x = 200; ex.y = 120;

const title = figma.createText();
title.name = 'Tooltip';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Tooltip';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, component: c.id, example: ex.id };
