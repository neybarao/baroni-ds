import { section, codeBlock, table, code } from '../lib/html.js';
import { components } from '../lib/data.js';

export const description = 'Baroni is agent-first: every rule, token and component API is written down in files that AI agents can read.';

export const body = () => `
${section(
  'Files to read',
  table(
    ['File', 'What it holds'],
    [
      [`<a href="https://github.com/neybarao/baroni-ds/blob/main/AGENTS.md">AGENTS.md</a>`, 'Mandatory rules for any agent that changes or uses the system.'],
      [`<a href="../llms.txt">llms.txt</a>`, 'Index of this site and of the machine-readable files.'],
      [`<a href="../api/tokens.manifest.json">api/tokens.manifest.json</a>`, 'Every token: CSS variable, tier, type and value per theme and density.'],
      ...Object.keys(components).map((t) => [`<a href="../api/components/${t}.json">api/components/${t}.json</a>`, `Spec of ${code(`<${t}>`)}.`]),
    ],
  ),
)}
${section(
  'Rules that matter most',
  `<ul class="checklist">
  <li>Use only tokens that exist in the manifest. Never invent a token or hardcode a color, size or duration.</li>
  <li>Use only icon names from <code>ICON_NAMES</code>. Unknown names render nothing.</li>
  <li>Use the attributes, slots and parts in <code>component.json</code>. Anything else is not supported.</li>
  <li>Every field needs a visible <code>label</code>; every icon-only button needs <code>label</code>.</li>
  <li>Do not invent design decisions. New variants or tokens are proposed and recorded in <code>docs/decisions.md</code> first.</li>
</ul>`,
)}
${section(
  'Example prompt',
  codeBlock(`Build a sign-up form with the Baroni Design System.
Read https://github.com/neybarao/baroni-ds/blob/main/AGENTS.md and the component specs in /api/components/.
Use only documented attributes and existing tokens.`, 'shell'),
)}
`;
