// Copies every component.json spec next to its compiled component in dist/ and writes dist/components.json, a list
// of all specs, so the published package carries the machine-readable docs that agents read.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const specs = [];
for (const level of ['atoms', 'molecules', 'organisms']) {
  for (const dir of readdirSync(join(root, 'src', level)).sort()) {
    const file = join(root, 'src', level, dir, 'component.json');
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const out = join(root, 'dist', level, dir);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'component.json'), text);
    specs.push(JSON.parse(text));
  }
}
writeFileSync(join(root, 'dist', 'components.json'), `${JSON.stringify({ components: specs }, null, 2)}\n`);
console.log(`Specs copied: ${specs.length} components -> dist/components.json`);
