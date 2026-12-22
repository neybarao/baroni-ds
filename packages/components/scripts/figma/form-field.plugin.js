// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Text field", "Textarea" or "Select" page: one component set with State x Size variants,
// every visual property bound to the input/* variables. Set KIND below before running (one page per run).
// Re-running rebuilds the page's component set from scratch. Requires the Icon page and synced variables.
const KIND = typeof FIELD_KIND === 'string' ? FIELD_KIND : 'Text field'; // 'Text field' | 'Textarea' | 'Select' | 'Time field'
const TAG = { 'Text field': 'baroni-text-field', Textarea: 'baroni-textarea', Select: 'baroni-select', 'Time field': 'baroni-time-field' }[KIND];
const STATES = ['Default', 'Focus', 'Filled', 'Disabled', 'Error'];
const SIZES = { sm: { icon: 16, lh: 20 }, md: { icon: 20, lh: 20 }, lg: { icon: 24, lh: 24 } };
const WIDTH = 280;
const SAMPLE = KIND === 'Time field' ? { value: '09:30 AM', placeholder: '--:-- --' } : { value: 'Value', placeholder: 'Placeholder' };

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const R = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Geist', style });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`);

let page = figma.root.children.find((p) => p.name === KIND);
if (!page) { page = figma.createPage(); page.name = KIND; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) if (n.name === KIND || n.name === `${KIND} build`) n.remove();

const text = (name, chars, { weight = 'Regular', size, lh, color }) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style: weight };
  t.characters = chars;
  t.setBoundVariable('fontSize', size);
  t.setBoundVariable('lineHeight', lh);
  t.fills = [paint(color)];
  return t;
};
const icon = (name, px, color, nodeName) => {
  const i = glyph(name).createInstance();
  i.name = nodeName;
  i.rescale(px / 24);
  for (const n of i.findAll((n) => n.type === 'VECTOR')) {
    if (n.strokes.length) n.strokes = [paint(color)];
    if (n.fills.length) n.fills = [paint(color)];
  }
  return i;
};

const variants = [];
for (const [size, { icon: iconPx, lh }] of Object.entries(SIZES)) {
  for (const state of STATES) {
    const disabled = state === 'Disabled';
    const c = figma.createComponent();
    c.name = `State=${state}, Size=${size}`;
    c.layoutMode = 'VERTICAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(WIDTH, 100);
    c.setBoundVariable('itemSpacing', V('input/field-gap'));
    c.fills = [];
    c.clipsContent = false;

    const label = text('Label', 'Label', { weight: 'Medium', size: V('input/label-font-size'), lh: V('input/label-line-height'), color: V('input/color/label') });
    label.setBoundVariable('fontWeight', V('input/label-font-weight'));
    c.appendChild(label);

    const field = figma.createFrame();
    field.name = 'Field';
    const multi = KIND === 'Textarea';
    field.layoutMode = multi ? 'VERTICAL' : 'HORIZONTAL';
    field.counterAxisAlignItems = multi ? 'MIN' : 'CENTER';
    field.setBoundVariable('itemSpacing', V('input/gap'));
    field.setBoundVariable('paddingLeft', V(`input/padding-inline/${size}`));
    field.setBoundVariable('paddingRight', V(`input/padding-inline/${size}`));
    if (multi) {
      field.setBoundVariable('paddingTop', V('input/padding-block'));
      field.setBoundVariable('paddingBottom', V('input/padding-block'));
    }
    for (const r of R) field.setBoundVariable(r, V('input/radius'));
    field.fills = [paint(V(disabled ? 'input/color/background-disabled' : 'input/color/background'))];
    field.strokes = [paint(V(state === 'Error' ? 'input/color/border-invalid' : state === 'Focus' ? 'input/color/border-focus' : 'input/color/border'))];
    field.strokeAlign = 'INSIDE';
    field.setBoundVariable('strokeWeight', V('input/border-width'));
    field.clipsContent = false;
    c.appendChild(field);
    field.layoutSizingHorizontal = 'FILL';
    if (multi) field.layoutSizingVertical = 'HUG';
    else { field.layoutSizingVertical = 'FIXED'; field.resize(WIDTH, 40); field.setBoundVariable('height', V(`input/height/${size}`)); }

    if (KIND === 'Text field') {
      const ic = icon('search', iconPx, V(disabled ? 'input/color/text-disabled' : 'input/color/icon'), 'Icon start');
      ic.visible = false;
      field.appendChild(ic);
    }
    const filled = state === 'Filled' || disabled;
    const value = text(filled ? 'Value' : 'Placeholder', filled ? SAMPLE.value : SAMPLE.placeholder, {
      size: V(`input/font-size/${size}`),
      lh: V(`input/line-height/${size}`),
      color: V(disabled ? 'input/color/text-disabled' : filled ? 'input/color/text' : 'input/color/placeholder'),
    });
    field.appendChild(value);
    value.layoutSizingHorizontal = 'FILL';
    if (multi) { value.textAutoResize = 'NONE'; value.resize(value.width, lh * 3); }
    if (KIND === 'Select') field.appendChild(icon('chevron-down', iconPx, V(disabled ? 'input/color/text-disabled' : 'input/color/icon'), 'Chevron'));
    if (KIND === 'Time field') field.appendChild(icon('clock', iconPx, V(disabled ? 'input/color/text-disabled' : 'input/color/icon'), 'Picker'));

    if (state === 'Focus') {
      // Focus ring: focus-ring width, 2px outside the field box (outline-offset).
      const ring = figma.createRectangle();
      ring.name = 'Focus ring';
      field.appendChild(ring);
      ring.layoutPositioning = 'ABSOLUTE';
      ring.x = -2; ring.y = -2; ring.resize(field.width + 4, field.height + 4);
      ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      ring.fills = [];
      ring.strokes = [paint(V('focus-ring/color'))];
      ring.strokeAlign = 'OUTSIDE';
      ring.setBoundVariable('strokeWeight', V('focus-ring/width'));
      ring.cornerRadius = 10;
    }

    const help = text('Help text', 'Help text', { size: V('input/help-font-size'), lh: V('input/help-line-height'), color: V('input/color/help') });
    c.appendChild(help);
    help.visible = state !== 'Error';
    if (state === 'Error') {
      const err = figma.createAutoLayout('HORIZONTAL', { name: 'Error' });
      err.setBoundVariable('itemSpacing', V('input/gap'));
      err.fills = [];
      err.appendChild(icon('error', 20, V('input/color/error'), 'Error icon'));
      err.appendChild(text('Error text', 'Error message', { size: V('input/help-font-size'), lh: V('input/help-line-height'), color: V('input/color/error') }));
      c.appendChild(err);
    }
    page.appendChild(c);
    variants.push(c);
  }
}

const set = figma.combineAsVariants(variants, page);
set.name = KIND;
set.description = `<${TAG}>. Spec: packages/components/src/atoms/${TAG}/component.json. Every property is bound to input/* variables; theme and density modes apply.`;
const P = {
  label: set.addComponentProperty('Label', 'TEXT', 'Label'),
  placeholder: set.addComponentProperty('Placeholder', 'TEXT', SAMPLE.placeholder),
  value: set.addComponentProperty('Value', 'TEXT', SAMPLE.value),
  help: set.addComponentProperty('Help text', 'TEXT', 'Help text'),
  showHelp: set.addComponentProperty('Show help', 'BOOLEAN', true),
};
if (KIND === 'Text field') {
  P.showIcon = set.addComponentProperty('Icon start', 'BOOLEAN', false);
  P.iconSwap = set.addComponentProperty('Icon start glyph', 'INSTANCE_SWAP', glyph('search').id);
}
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: P.label };
  const val = v.findOne((n) => n.name === 'Value' || n.name === 'Placeholder');
  val.componentPropertyReferences = { characters: val.name === 'Value' ? P.value : P.placeholder };
  const h = v.findOne((n) => n.name === 'Help text');
  if (h.visible) h.componentPropertyReferences = { characters: P.help, visible: P.showHelp };
  else h.componentPropertyReferences = { characters: P.help };
  const ic = v.findOne((n) => n.name === 'Icon start');
  if (ic) ic.componentPropertyReferences = { visible: P.showIcon, mainComponent: P.iconSwap };
}

// Grid: states across, sizes down.
const GAP = 40;
let y = 32, maxW = 0;
for (const size of Object.keys(SIZES)) {
  let x = 32, rowH = 0;
  for (const state of STATES) {
    const v = set.children.find((n) => n.name === `State=${state}, Size=${size}`);
    v.x = x; v.y = y;
    x += v.width + GAP;
    rowH = Math.max(rowH, v.height);
  }
  maxW = Math.max(maxW, x);
  y += rowH + GAP;
}
set.resize(maxW - GAP + 32, y - GAP + 32);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const title = figma.createText();
title.name = KIND;
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = KIND;
title.fontSize = 40;
page.appendChild(title);
title.x = 0; title.y = 0;

return { page: page.id, set: set.id, variants: set.children.length, size: [set.width, set.height], props: Object.keys(set.componentPropertyDefinitions) };
