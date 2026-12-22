// Figma: two-month range example on the Date picker page (clone of 'Example: range'). Run after syncing calendar/months-gap. D103.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => { const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col); if (!v) throw new Error('missing ' + name); return v; };
for (const style of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'Geist', style });
const page = figma.root.children.find((p) => p.name === 'Date picker');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => n.name === 'Example: range, two months')) n.remove();
const src = page.children.find((n) => n.name === 'Example: range');
const daySet = page.children.find((n) => n.type === 'COMPONENT_SET' && n.name === 'Calendar day');
const pDay = Object.keys(daySet.componentPropertyDefinitions).find((k) => k.startsWith('Day'));
const ex = src.clone();
ex.name = 'Example: range, two months';
page.appendChild(ex);
const panel = ex.findOne((n) => n.name === 'Popup');
// Month 1 = the existing header, weekdays and weeks, moved into a column.
const m1 = figma.createAutoLayout('VERTICAL', { name: 'Month' });
m1.fills = [];
m1.setBoundVariable('itemSpacing', V('calendar/gap'));
for (const c of [...panel.children]) m1.appendChild(c);
const months = figma.createAutoLayout('HORIZONTAL', { name: 'Months' });
months.fills = [];
months.setBoundVariable('itemSpacing', V('calendar/months-gap'));
panel.appendChild(months);
months.appendChild(m1);
const m2 = m1.clone();
months.appendChild(m2);
// Month 1 keeps only the previous button; month 2 only the next button.
const h1 = m1.findOne((n) => n.name === 'Header');
const h2 = m2.findOne((n) => n.name === 'Header');
h1.findOne((n) => n.name === 'Next month').opacity = 0;
h2.findOne((n) => n.name === 'Previous month').opacity = 0;
h2.findOne((n) => n.name === 'Title').characters = 'January 2027';
// Month 2: January 2027 starts on a Friday (Sunday-first grid), 31 days, plain days.
for (const w of m2.children.filter((n) => n.name === 'Week')) w.remove();
const def = daySet.children.find((v) => v.name === 'State=Default');
let row;
for (let i = 0; i < 42; i++) {
  if (i % 7 === 0) { row = figma.createAutoLayout('HORIZONTAL', { name: 'Week' }); row.fills = []; m2.appendChild(row); }
  const n = i - 4;
  const inst = def.createInstance();
  if (n < 1 || n > 31) inst.opacity = 0; else inst.setProperties({ [pDay]: String(n) });
  row.appendChild(inst);
}
ex.x = src.x + src.width + 80; ex.y = src.y;
await ex.screenshot({ scale: 1 });
return { sync: globalThis.__sync, example: ex.id };
