// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Checkbox", "Switch" or "Radio" page (Radio also gets the "Radio group" set): one component
// set per control, every visual property bound to the choice/* and input/* variables.
// Define CHOICE_KIND before the script ('Checkbox' | 'Switch' | 'Radio'); one page per run.
// Re-running rebuilds the page's component sets. Requires the Icon page and synced variables.
const KIND = typeof CHOICE_KIND === 'string' ? CHOICE_KIND : 'Checkbox';
const TAG = { Checkbox: 'baroni-checkbox', Switch: 'baroni-switch', Radio: 'baroni-radio' }[KIND];
const AXES = {
  Checkbox: { State: ['Unchecked', 'Checked', 'Indeterminate'], Interaction: ['Default', 'Hover', 'Focus', 'Disabled', 'Error'] },
  Switch: { State: ['Off', 'On'], Interaction: ['Default', 'Hover', 'Focus', 'Disabled', 'Error'] },
  Radio: { State: ['Unselected', 'Selected'], Interaction: ['Default', 'Hover', 'Focus', 'Disabled', 'Error'] },
}[KIND];
const SIZES = KIND === 'Switch' ? { sm: 16, md: 24, lg: 24 } : { sm: 16, md: 16, lg: 24 };
const TRACK = { sm: 32, md: 48, lg: 48 };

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
const radius = (n, v) => { for (const r of R) n.setBoundVariable(r, v); };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`);

let page = figma.root.children.find((p) => p.name === KIND);
if (!page) { page = figma.createPage(); page.name = KIND; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) if ([KIND, 'Radio group'].includes(n.name)) n.remove();

const text = (name, chars, size, lh, color, weight = 'Regular') => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style: weight };
  t.characters = chars;
  t.setBoundVariable('fontSize', size);
  t.setBoundVariable('lineHeight', lh);
  t.fills = [paint(color)];
  return t;
};
const ring = (parent, r) => {
  const n = figma.createRectangle();
  n.name = 'Focus ring';
  parent.appendChild(n);
  n.layoutPositioning = 'ABSOLUTE';
  n.x = -2; n.y = -2; n.resize(parent.width + 4, parent.height + 4);
  n.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  n.fills = [];
  n.strokes = [paint(V('focus-ring/color'))];
  n.strokeAlign = 'OUTSIDE';
  n.setBoundVariable('strokeWeight', V('focus-ring/width'));
  n.cornerRadius = r;
};
// Check and dash marks, drawn on a 20px grid like the inline SVG in code.
const mark = (path, px, color) => {
  const s = px / 20;
  const v = figma.createVector();
  v.name = 'Mark';
  v.vectorPaths = [{ windingRule: 'NONE', data: path.replace(/[\d.]+/g, (d) => String(+d * s)) }];
  v.strokes = [paint(color)];
  v.strokeWeight = 2.5 * s;
  v.strokeCap = 'ROUND';
  v.strokeJoin = 'ROUND';
  v.fills = [];
  return v;
};

function control(state, inter, size) {
  const px = SIZES[size];
  const on = !['Unchecked', 'Off', 'Unselected'].includes(state);
  const dis = inter === 'Disabled';
  const hover = inter === 'Hover';
  const box = figma.createFrame();
  box.name = KIND === 'Switch' ? 'Track' : 'Box';
  box.clipsContent = false;
  box.layoutMode = 'HORIZONTAL';
  box.counterAxisAlignItems = 'CENTER';
  box.primaryAxisSizingMode = 'FIXED';
  box.counterAxisSizingMode = 'FIXED';
  box.resize(KIND === 'Switch' ? TRACK[size] : px, px);
  box.setBoundVariable('height', V(KIND === 'Switch' ? `choice/switch-size/${size}` : `choice/size/${size}`));
  box.setBoundVariable('width', V(KIND === 'Switch' ? `choice/switch-track-width/${size}` : `choice/size/${size}`));
  box.strokeAlign = 'INSIDE';
  box.setBoundVariable('strokeWeight', V('choice/border-width'));
  radius(box, KIND === 'Checkbox' ? V('choice/radius') : V('radius/full', 'Semantic'));
  if (KIND === 'Switch') {
    box.primaryAxisAlignItems = on ? 'MAX' : 'MIN';
    for (const p of ['paddingLeft', 'paddingRight']) box.setBoundVariable(p, V('choice/switch-thumb-inset'));
    box.fills = [paint(V(dis ? 'choice/color/background-disabled' : on ? (hover ? 'choice/color/background-checked-hover' : 'choice/color/background-checked') : 'choice/color/switch-track'))];
    box.strokes = dis ? [paint(V('choice/color/border-disabled'))] : inter === 'Error' ? [paint(V('choice/color/border-invalid'))] : on ? [paint(V('choice/color/border-checked'))] : [];
    const thumb = figma.createEllipse();
    thumb.name = 'Thumb';
    thumb.resize(px - 4, px - 4);
    thumb.fills = [paint(V(dis ? 'choice/color/mark-disabled' : on ? 'choice/color/switch-thumb-checked' : 'choice/color/switch-thumb'))];
    box.appendChild(thumb);
  } else {
    box.primaryAxisAlignItems = 'CENTER';
    const err = inter === 'Error';
    box.fills = [paint(V(dis ? 'choice/color/background-disabled' : on ? (hover ? 'choice/color/background-checked-hover' : 'choice/color/background-checked') : hover ? 'choice/color/background-hover' : 'choice/color/background'))];
    box.strokes = [paint(V(dis ? 'choice/color/border-disabled' : on ? 'choice/color/border-checked' : err ? 'choice/color/border-invalid' : 'choice/color/border'))];
    const markColor = V(dis ? 'choice/color/mark-disabled' : 'choice/color/mark');
    if (KIND === 'Radio' && on) {
      const dot = figma.createEllipse();
      dot.name = 'Dot';
      dot.resize(8, 8);
      for (const d of ['width', 'height']) dot.setBoundVariable(d, V('choice/radio-dot-size'));
      dot.fills = [paint(markColor)];
      box.appendChild(dot);
    }
    if (KIND === 'Checkbox' && on) {
      const path = state === 'Checked' ? 'M 5 10.5 L 8.5 14 L 15 6.5' : 'M 5 10 L 15 10';
      const nums = path.match(/[\d.]+/g).map(Number);
      const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
      const m = mark(path, px, markColor);
      box.appendChild(m);
      m.layoutPositioning = 'ABSOLUTE';
      m.x = Math.min(...xs) * px / 20;
      m.y = Math.min(...ys) * px / 20;
    }
  }
  if (inter === 'Focus') ring(box, KIND === 'Checkbox' ? 6 : 999);
  return box;
}

function option(state, inter, size) {
  const c = figma.createComponent();
  c.name = `State=${state}, Interaction=${inter}, Size=${size}`;
  c.layoutMode = 'VERTICAL';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.clipsContent = false;
  const row = figma.createAutoLayout('HORIZONTAL', { name: 'Row' });
  row.counterAxisAlignItems = 'CENTER';
  row.setBoundVariable('itemSpacing', V('choice/gap'));
  row.setBoundVariable('minHeight', V('choice/min-height'));
  row.fills = [];
  row.clipsContent = false;
  c.appendChild(row);
  row.appendChild(control(state, inter, size));
  row.appendChild(text('Label', 'Label', V(`choice/label-font-size/${size}`), V(`choice/label-line-height/${size}`),
    V(inter === 'Disabled' ? 'choice/color/label-disabled' : 'choice/color/label')));
  if (KIND !== 'Radio') {
    const indent = (KIND === 'Switch' ? TRACK[size] : SIZES[size]) + 8;
    const help = text('Help text', 'Help text', V('input/help-font-size'), V('input/help-line-height'), V('input/color/help'));
    const helpRow = figma.createAutoLayout('HORIZONTAL', { name: 'Help', paddingLeft: indent });
    helpRow.fills = [];
    helpRow.visible = false;
    helpRow.appendChild(help);
    c.appendChild(helpRow);
    if (inter === 'Error') {
      const err = figma.createAutoLayout('HORIZONTAL', { name: 'Error', paddingLeft: indent });
      err.setBoundVariable('itemSpacing', V('input/gap'));
      err.fills = [];
      const ic = glyph('error').createInstance();
      ic.name = 'Error icon';
      ic.rescale(16 / 24);
      for (const n of ic.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(V('input/color/error'))]; if (n.fills.length) n.fills = [paint(V('input/color/error'))]; }
      err.appendChild(ic);
      err.appendChild(text('Error text', 'Error message', V('input/help-font-size'), V('input/help-line-height'), V('input/color/error')));
      c.appendChild(err);
    }
  }
  page.appendChild(c);
  return c;
}

const variants = [];
for (const size of Object.keys(SIZES)) for (const state of AXES.State) for (const inter of AXES.Interaction) variants.push(option(state, inter, size));
const set = figma.combineAsVariants(variants, page);
set.name = KIND;
set.description = `<${TAG}>. Spec: packages/components/src/atoms/${TAG}/component.json. Bound to choice/* variables; theme and density modes apply.`;
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Label');
const pHelp = KIND !== 'Radio' ? set.addComponentProperty('Help text', 'TEXT', 'Help text') : null;
const pShow = KIND !== 'Radio' ? set.addComponentProperty('Show help', 'BOOLEAN', false) : null;
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  const h = v.findOne((n) => n.name === 'Help text');
  if (h) {
    h.componentPropertyReferences = { characters: pHelp };
    v.findOne((n) => n.name === 'Help').componentPropertyReferences = { visible: pShow };
  }
}
// Grid: interactions across, state x size down.
const GAP = 32;
let y = 32, maxW = 0;
for (const size of Object.keys(SIZES)) for (const state of AXES.State) {
  let x = 32, rowH = 0;
  for (const inter of AXES.Interaction) {
    const v = set.children.find((n) => n.name === `State=${state}, Interaction=${inter}, Size=${size}`);
    v.x = x; v.y = y;
    x += 200;
    rowH = Math.max(rowH, v.height);
  }
  maxW = Math.max(maxW, x);
  y += rowH + GAP;
}
set.resize(maxW, y);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const ids = { set: set.id, variants: set.children.length };
if (KIND === 'Radio') {
  // Radio group: label, three Radio instances and help text, vertical or horizontal.
  const pick = (state) => set.children.find((n) => n.name === `State=${state}, Interaction=Default, Size=md`);
  const groups = ['Vertical', 'Horizontal'].map((o) => {
    const g = figma.createComponent();
    g.name = `Orientation=${o}`;
    g.layoutMode = 'VERTICAL';
    g.primaryAxisSizingMode = 'AUTO';
    g.counterAxisSizingMode = 'AUTO';
    g.setBoundVariable('itemSpacing', V('input/field-gap'));
    g.fills = [];
    const label = text('Group label', 'Label', V('input/label-font-size'), V('input/label-line-height'), V('input/color/label'), 'Medium');
    label.setBoundVariable('fontWeight', V('input/label-font-weight'));
    g.appendChild(label);
    const opts = figma.createAutoLayout(o === 'Vertical' ? 'VERTICAL' : 'HORIZONTAL', { name: 'Options' });
    opts.setBoundVariable('itemSpacing', V(o === 'Vertical' ? 'choice/options-gap' : 'space/lg', o === 'Vertical' ? 'Component' : 'Semantic'));
    opts.fills = [];
    ['Selected', 'Unselected', 'Unselected'].forEach((s, i) => {
      const inst = pick(s).createInstance();
      inst.name = `Option ${i + 1}`;
      opts.appendChild(inst);
    });
    g.appendChild(opts);
    const help = text('Help text', 'Help text', V('input/help-font-size'), V('input/help-line-height'), V('input/color/help'));
    g.appendChild(help);
    page.appendChild(g);
    return g;
  });
  const gs = figma.combineAsVariants(groups, page);
  gs.name = 'Radio group';
  gs.description = '<baroni-radio-group> holding <baroni-radio> options. Spec: packages/components/src/molecules/baroni-radio-group/component.json.';
  const gl = gs.addComponentProperty('Label', 'TEXT', 'Label');
  const gh = gs.addComponentProperty('Help text', 'TEXT', 'Help text');
  const gsh = gs.addComponentProperty('Show help', 'BOOLEAN', true);
  for (const v of gs.children) {
    v.findOne((n) => n.name === 'Group label').componentPropertyReferences = { characters: gl };
    v.findOne((n) => n.name === 'Help text').componentPropertyReferences = { characters: gh, visible: gsh };
  }
  gs.children[0].x = 32; gs.children[0].y = 32;
  gs.children[1].x = 32 + gs.children[0].width + 64; gs.children[1].y = 32;
  gs.resize(gs.children[1].x + gs.children[1].width + 32, Math.max(gs.children[0].height, gs.children[1].height) + 64);
  gs.x = set.width + 80; gs.y = 120;
  gs.fills = [paint(V('color/background/canvas', 'Theme'))];
  gs.cornerRadius = 16;
  ids.group = gs.id;
}

const title = figma.createText();
title.name = KIND;
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = KIND;
title.fontSize = 40;
page.appendChild(title);
title.x = 0; title.y = 0;
return ids;
