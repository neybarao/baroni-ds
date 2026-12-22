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
  'Groups',
  example({
    html: `
<baroni-combobox label="Time zone" placeholder="Search time zones">
  <optgroup label="Americas">
    <option value="America/Sao_Paulo">São Paulo</option>
    <option value="America/New_York">New York</option>
  </optgroup>
  <optgroup label="Europe">
    <option value="Europe/Lisbon">Lisbon</option>
    <option value="Europe/Paris">Paris</option>
  </optgroup>
</baroni-combobox>`,
  }),
  'Wrap options in <code>&lt;optgroup label&gt;</code>, as in a select. Each group shows its label and is a <code>role="group"</code> named by it, so screen readers say the group when the active option enters it. Typing filters options, not group names; a group with no match disappears. A disabled <code>optgroup</code> disables its options. The same works in <code>baroni-multi-select</code>.',
)}
${section(
  'Options from a server',
  example({
    html: `
<baroni-combobox id="city" label="City" placeholder="Search cities"></baroni-combobox>
<script type="module">
  await customElements.whenDefined('baroni-combobox');
  document.getElementById('city').loadOptions = async (query, signal) => {
    const res = await fetch('/api/cities?q=' + encodeURIComponent(query), { signal });
    const cities = await res.json(); // [{ id, name }]
    return cities.map((c) => ({ value: c.id, label: c.name }));
  };
</script>`,
  }),
  'For long or remote lists, set <code>loadOptions</code> instead of writing <code>&lt;option&gt;</code> children. It is called with an empty query when the list opens and with the typed text after a short pause (<code>load-delay</code>, 250 ms); a newer query aborts the older one through the signal. While it runs the list shows <code>loading-label</code> with a spinner; a failure shows <code>load-error-label</code>. Both, and the number of results, are announced. The options are shown as returned, so filter them on the server. The chosen option keeps its label even when later results no longer include it. (The example calls an endpoint of your own.)',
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
