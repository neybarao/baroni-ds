// Figma Plugin API script (run with the Figma MCP `use_figma` tool) after the variable collections.
// Upserts elevation effect styles (shadow colors bound to Theme variables) and text styles
// (family, weight, size and line-height bound to Semantic variables). Never deletes.
const PAYLOAD = __PAYLOAD__;

const allCols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(allCols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const find = (collection, name) => all.find((v) => colName[v.variableCollectionId] === collection && v.name === name);
const errors = [];
const ids = { effectStyles: [], textStyles: [] };

// Effect styles
const effects = await figma.getLocalEffectStylesAsync();
for (const spec of PAYLOAD.effectStyles) {
  let style = effects.find((s) => s.name === spec.name);
  if (!style) { style = figma.createEffectStyle(); style.name = spec.name; }
  style.description = spec.description;
  style.effects = spec.layers.map((l) => {
    const v = find('Theme', l.color);
    const base = { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.1 }, offset: { x: l.x, y: l.y }, radius: l.blur, spread: l.spread, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false };
    if (!v) { errors.push(`${spec.name}: missing variable ${l.color}`); return base; }
    return figma.variables.setBoundVariableForEffect(base, 'color', v);
  });
  ids.effectStyles.push(style.id);
}

// Text styles: resolve family and weight values to load the right font first.
const fonts = await figma.listAvailableFontsAsync();
const texts = await figma.getLocalTextStylesAsync();
const resolve = async (v) => {
  let val = v.valuesByMode[Object.keys(v.valuesByMode)[0]];
  while (val && val.type === 'VARIABLE_ALIAS') {
    const t = await figma.variables.getVariableByIdAsync(val.id);
    val = t.valuesByMode[Object.keys(t.valuesByMode)[0]];
  }
  return val;
};
const WEIGHT_STYLE = { 400: ['Regular'], 500: ['Medium'], 600: ['SemiBold', 'Semi Bold'], 700: ['Bold'] };
for (const spec of PAYLOAD.textStyles) {
  const vFamily = find('Semantic', spec.family);
  const vWeight = find('Semantic', spec.weight);
  const vSize = find('Semantic', spec.size);
  const vLine = find('Semantic', spec.lineHeight);
  if (!vFamily || !vWeight || !vSize || !vLine) { errors.push(`${spec.name}: missing variable`); continue; }
  const family = await resolve(vFamily);
  const weight = await resolve(vWeight);
  const styleName = WEIGHT_STYLE[weight].find((s) => fonts.some((f) => f.fontName.family === family && f.fontName.style === s));
  if (!styleName) { errors.push(`${spec.name}: font ${family} ${weight} not available in Figma`); continue; }
  await figma.loadFontAsync({ family, style: styleName });
  let style = texts.find((s) => s.name === spec.name);
  if (!style) { style = figma.createTextStyle(); style.name = spec.name; }
  style.fontName = { family, style: styleName };
  style.fontSize = await resolve(vSize);
  style.lineHeight = { value: await resolve(vLine), unit: 'PIXELS' };
  style.letterSpacing = { value: spec.letterSpacing, unit: 'PERCENT' };
  style.setBoundVariable('fontFamily', vFamily);
  style.setBoundVariable('fontWeight', vWeight);
  style.setBoundVariable('fontSize', vSize);
  style.setBoundVariable('lineHeight', vLine);
  ids.textStyles.push(style.id);
}
return { effectStyles: ids.effectStyles.length, textStyles: ids.textStyles.length, ids, errors };
