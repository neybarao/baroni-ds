import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-combobox';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Filtering a list',
  example({
    html: `
<baroni-combobox label="Country" name="country" placeholder="Start typing">
  <option value="ao">Angola</option>
  <option value="br">Brazil</option>
  <option value="cv">Cape Verde</option>
  <option value="mz">Mozambique</option>
  <option value="pt">Portugal</option>
  <option value="st">São Tomé and Príncipe</option>
</baroni-combobox>`,
  }),
  'Typing filters by "contains", ignoring case and accents, and the arrow keys move through the matches. Use it when the list is long enough that scrolling a select gets slow (roughly 15 or more options).',
)}
${section(
  'Free text with suggestions',
  example({
    html: `
<baroni-combobox label="Tag" allow-custom>
  <option>design</option>
  <option>research</option>
  <option>engineering</option>
</baroni-combobox>`,
  }),
  'With <code>allow-custom</code>, text that matches no option is kept as the value. Without it, leaving the field restores the selected option, so the value is always one of the options.',
)}
${section(
  'States',
  example({
    html: `
<baroni-combobox label="Disabled" value="br" disabled><option value="br">Brazil</option></baroni-combobox>
<baroni-combobox label="Billing country" required error-text="Choose a country."><option value="br">Brazil</option></baroni-combobox>`,
    stack: true,
  }),
)}
${section(
  'Best practices',
  doDont(
    'Use a combobox for long lists people can name, like countries, people or tags. Keep option text short and unique.',
    'Use it for 2 to 5 options (use a radio group or segmented control) or for actions (use a dropdown menu).',
  ),
)}
${referenceSections(tag)}
`;
