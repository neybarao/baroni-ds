// Figma Plugin API script (run with the Figma MCP `use_figma` tool). Upserts one variable collection
// by name: creates missing modes and variables, updates values, scopes, descriptions and code syntax.
// It never deletes; variables in Figma that are not in the payload are reported as `extra`.
const PAYLOAD = __PAYLOAD__;

const collections = await figma.variables.getLocalVariableCollectionsAsync();
let col = collections.find((c) => c.name === PAYLOAD.collection);
const created = !col;
if (!col) col = figma.variables.createVariableCollection(PAYLOAD.collection);

// Modes: rename the first one, add the rest, by position.
PAYLOAD.modes.forEach((name, i) => {
  if (col.modes[i]) {
    if (col.modes[i].name !== name) col.renameMode(col.modes[i].modeId, name);
  } else col.addMode(name);
});
const modeId = Object.fromEntries(col.modes.map((m) => [m.name, m.modeId]));

// Lookup of every local variable by "Collection::name", for aliases across collections.
const allCols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(allCols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const lookup = new Map(all.map((v) => [`${colName[v.variableCollectionId]}::${v.name}`, v]));

const counts = { created: 0, updated: 0 };
const errors = [];
const seen = new Set();
for (const spec of PAYLOAD.variables) {
  seen.add(spec.name);
  let v = lookup.get(`${PAYLOAD.collection}::${spec.name}`);
  if (v && v.resolvedType !== spec.type) {
    errors.push(`${spec.name}: type is ${v.resolvedType} in Figma, ${spec.type} in code (left unchanged)`);
    continue;
  }
  if (!v) {
    v = figma.variables.createVariable(spec.name, col, spec.type);
    lookup.set(`${PAYLOAD.collection}::${spec.name}`, v);
    counts.created++;
  } else counts.updated++;
  v.scopes = spec.scopes;
  v.description = spec.description || '';
  v.setVariableCodeSyntax('WEB', spec.web);
  for (const [mode, val] of Object.entries(spec.values)) {
    if (val && typeof val === 'object' && val.alias) {
      const target = lookup.get(`${val.alias[0]}::${val.alias[1]}`);
      if (!target) { errors.push(`${spec.name}: alias target ${val.alias.join('::')} not found`); continue; }
      v.setValueForMode(modeId[mode], { type: 'VARIABLE_ALIAS', id: target.id });
    } else v.setValueForMode(modeId[mode], val);
  }
}

const extra = all.filter((v) => v.variableCollectionId === col.id && !seen.has(v.name)).map((v) => v.name);
return { collection: PAYLOAD.collection, collectionId: col.id, collectionCreated: created, modes: col.modes.map((m) => m.name), ...counts, total: PAYLOAD.variables.length, extra, errors };
