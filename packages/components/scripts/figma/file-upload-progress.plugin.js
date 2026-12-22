// Figma: Uploading and Done variants of File upload item (File upload page). Run after syncing file-upload/item/icon/done and file-upload/item/progress-gap. D101.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => { const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col); if (!v) throw new Error('missing ' + name); return v; };
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
for (const style of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'Geist', style });
const page = await figma.getNodeByIdAsync('77:42');
await figma.setCurrentPageAsync(page);
const set = await figma.getNodeByIdAsync('77:61');
for (const v of set.children.filter((v) => ['State=Uploading', 'State=Done'].includes(v.name))) v.remove();
const base = set.children.find((v) => v.name === 'State=Default');
const setMeta = (variant, chars) => {
  const t = variant.findOne((n) => n.name === 'Meta' && n.type === 'TEXT');
  t.componentPropertyReferences = {};
  t.characters = chars;
};
// Uploading: progress bar under the meta line.
const up = base.clone();
set.appendChild(up);
up.name = 'State=Uploading';
setMeta(up, '3.1 MB · 64%');
const info = up.findOne((n) => n.name === 'Info');
const bar = figma.createFrame();
bar.name = 'Progress';
bar.layoutMode = 'HORIZONTAL';
bar.resize(200, 4);
bar.counterAxisSizingMode = 'FIXED';
bar.primaryAxisSizingMode = 'FIXED';
bar.setBoundVariable('height', V('progress/height/sm'));
bar.fills = [paint(V('progress/color/track'))];
for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) bar.setBoundVariable(r, V('progress/radius'));
bar.clipsContent = true;
const fill = figma.createRectangle();
fill.name = 'Fill';
fill.fills = [paint(V('progress/color/brand'))];
bar.appendChild(fill);
fill.layoutSizingVertical = 'FILL';
info.appendChild(bar);
bar.layoutSizingHorizontal = 'FILL';
fill.resize(Math.round(bar.width * 0.64), bar.height);
fill.layoutSizingVertical = 'FILL';
// Gap above the bar: a spacer bound to progress-gap (Info keeps its own itemSpacing for name/meta).
const gap = figma.createFrame();
gap.name = 'Gap';
gap.fills = [];
gap.resize(1, 4);
gap.setBoundVariable('height', V('file-upload/item/progress-gap'));
info.insertChild(info.children.indexOf(bar), gap);
// Done: check icon in the success color, done label.
const done = base.clone();
set.appendChild(done);
done.name = 'State=Done';
setMeta(done, '920 kB · Uploaded');
const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyph = iconPage.findOne((n) => n.name === 'Glyph/line/check-circle' && n.type === 'COMPONENT');
const icon = done.findOne((n) => n.name === 'Icon' && n.type === 'INSTANCE');
const swapKey = null; // the item icon is a glyph instance itself, so swap it directly
icon.swapComponent(glyph);
for (const n of icon.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(V('file-upload/item/icon/done'))]; if (n.fills.length) n.fills = [paint(V('file-upload/item/icon/done'))]; }
// Layout: two columns.
// The set is a vertical auto-layout: it hugs the new variants.
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.description = (set.description || '').replace(/ States: .*$/, '') + ' States: Uploading (setProgress, 0-99 or null) and Done (setProgress 100) added in D101.';
await set.screenshot({ scale: 1 });
return { sync: globalThis.__sync, set: set.id, uploading: up.id, done: done.id, swapKey: swapKey || null, glyph: glyph ? glyph.id : null };
