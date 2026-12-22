// Figma: Thumbnail variant of "File upload item" (File upload page 77:42, set 77:61). Run after syncing file-upload/item/thumbnail-*. D106.
// Clones State=Default, replaces the icon with a rectangle bound to thumbnail-size and thumbnail-radius (a gradient stands for the image).
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name) => all.find((x) => x.name === name && colName[x.variableCollectionId] === 'Component');
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Geist', style });
const page = await figma.getNodeByIdAsync('77:42');
await figma.setCurrentPageAsync(page);
const set = await figma.getNodeByIdAsync('77:61');
for (const v of set.children.filter((v) => v.name === 'State=Thumbnail')) v.remove();
const t = set.children.find((v) => v.name === 'State=Default').clone();
set.appendChild(t);
t.name = 'State=Thumbnail';
for (const [n, chars] of [['Name', 'team-photo.png'], ['Meta', '840 kB']]) { const x = t.findOne((k) => k.name === n && k.type === 'TEXT'); x.componentPropertyReferences = {}; x.characters = chars; }
const icon = t.findOne((n) => n.name === 'Icon');
const img = figma.createRectangle();
img.name = 'Thumbnail';
img.setBoundVariable('width', V('file-upload/item/thumbnail-size'));
img.setBoundVariable('height', V('file-upload/item/thumbnail-size'));
for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) img.setBoundVariable(r, V('file-upload/item/thumbnail-radius'));
img.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.23, g: 0.53, b: 0.78, a: 1 } }, { position: 1, color: { r: 0.18, g: 0.56, b: 0.36, a: 1 } }] }];
t.insertChild(t.children.indexOf(icon), img);
icon.remove();
set.primaryAxisSizingMode = 'AUTO';
return { variant: t.id };
