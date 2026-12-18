import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-select';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    layout: 'stack',
    html: `
<baroni-select label="Country" placeholder="Choose a country" help-text="Used for shipping.">
  <option value="br">Brazil</option>
  <option value="pt">Portugal</option>
  <option value="us">United States</option>
</baroni-select>`,
  }),
  'Write options as normal <code>&lt;option&gt;</code> children. The native select is used inside, so keyboard and mobile pickers work as users expect.',
)}
${section(
  'Groups',
  example({
    layout: 'stack',
    html: `
<baroni-select label="Plan" value="pro">
  <optgroup label="Monthly">
    <option value="starter">Starter</option>
    <option value="pro">Pro</option>
  </optgroup>
  <optgroup label="Yearly">
    <option value="pro-year">Pro (yearly)</option>
  </optgroup>
</baroni-select>`,
  }),
)}
${section(
  'States',
  example({
    layout: 'grid',
    html: `
<baroni-select label="Size" required placeholder="Choose a size" error-text="Choose a size to continue.">
  <option>Small</option>
  <option>Large</option>
</baroni-select>
<baroni-select label="Disabled" disabled>
  <option>Option</option>
</baroni-select>`,
  }),
  'With <code>required</code> and a <code>placeholder</code>, the form cannot be submitted until something is chosen.',
)}
${section(
  'Best practices',
  doDont('Give the select a visible label, such as "Country".', 'Use a placeholder like "Choose a country" as the only label.'),
)}
${referenceSections(tag)}
`;
