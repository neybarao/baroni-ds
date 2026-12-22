// Figma: Combobox group label component and a grouped open-list example on the Combobox page. Run after syncing combobox/text/group and combobox/group-label* variables. D100.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => { const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col); if (!v) throw new Error('missing ' + name); return v; };
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
for (const style of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'Geist', style });
const page = await figma.getNodeByIdAsync('75:7');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => ['Combobox group label', 'Combobox open (groups)'].includes(n.name))) n.remove();
// Group label component.
const g = figma.createComponent();
g.name = 'Combobox group label';
g.layoutMode = 'HORIZONTAL';
g.resize(272, 32);
g.primaryAxisSizingMode = 'FIXED';
g.counterAxisSizingMode = 'AUTO';
g.fills = [];
g.setBoundVariable('paddingTop', V('combobox/group-label-padding-block'));
g.setBoundVariable('paddingBottom', V('menu/padding'));
for (const p of ['paddingLeft', 'paddingRight']) g.setBoundVariable(p, V('menu/item/padding-inline'));
const t = figma.createText();
t.name = 'Label';
t.fontName = { family: 'Geist', style: 'SemiBold' };
t.characters = 'Europe';
t.setBoundVariable('fontSize', V('combobox/group-label-font-size'));
t.setBoundVariable('lineHeight', V('combobox/group-label-line-height'));
t.fills = [paint(V('combobox/text/group'))];
g.appendChild(t);
const pL = g.addComponentProperty('Label', 'TEXT', 'Europe');
t.componentPropertyReferences = { characters: pL };
g.description = 'Label of an <optgroup> in the baroni-combobox / baroni-multi-select list (role=group named by it). The first group in a list uses menu/padding above instead of the padding-block token.';
g.x = 0; g.y = 1160;
page.appendChild(g);
// Example: open list with groups, built from the existing example.
const src = await figma.getNodeByIdAsync('75:182');
const ex = src.clone();
ex.name = 'Combobox open (groups)';
page.appendChild(ex);
const field = ex.children.find((n) => n.name === 'Combobox');
const lb = ex.children.find((n) => n.name === 'Listbox');
const opts = lb.children.filter((n) => n.type === 'INSTANCE');
const optSet = await figma.getNodeByIdAsync('75:170');
const labelKey = Object.keys(optSet.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
const want = [['Americas', null], [null, 'São Paulo', 'Active'], [null, 'New York', 'Default'], ['Europe', null], [null, 'Lisbon', 'Selected'], [null, 'Paris', 'Default'], ['Asia (not available)', null], [null, 'Tokyo', 'Disabled']];
for (const o of opts) o.remove();
for (const [grp, label, state] of want) {
  if (grp) {
    const gi = g.createInstance();
    gi.setProperties({ [pL]: grp });
    if (grp === 'Americas') gi.setBoundVariable('paddingTop', V('menu/padding'));
    lb.appendChild(gi);
    gi.layoutSizingHorizontal = 'FILL';
  } else {
    const oi = optSet.children.find((v) => v.name === `State=${state}`).createInstance();
    oi.setProperties({ [labelKey]: label });
    lb.appendChild(oi);
    oi.layoutSizingHorizontal = 'FILL';
  }
}
ex.x = 760; ex.y = 590;
await ex.screenshot({ scale: 2 });
return { sync: globalThis.__sync, groupLabel: g.id, example: ex.id, field: field && field.id };
