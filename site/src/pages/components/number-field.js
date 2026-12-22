import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-number-field';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-number-field label="Quantity" value="1" min="1" max="10" help-text="From 1 to 10."></baroni-number-field>
<baroni-number-field label="Weight (kg)" step="0.5" min="0"></baroni-number-field>`,
    stack: true,
  }),
  'The buttons and the arrow keys add or remove one <code>step</code>; Page Up and Page Down move ten steps. Typed values outside <code>min</code> and <code>max</code> are clamped when the field is left.',
)}
${section(
  'Formatting',
  example({
    html: `
<div lang="pt-BR">
  <baroni-number-field id="price" label="Preço" value="19.9" min="0" decrease-label="Diminuir" increase-label="Aumentar"></baroni-number-field>
</div>
<script type="module">
  await customElements.whenDefined('baroni-number-field');
  document.getElementById('price').formatOptions = { style: 'currency', currency: 'BRL' };
</script>`,
  }),
  'The text is formatted and read in the page language. <code>formatOptions</code> takes <code>Intl.NumberFormat</code> options; the form still submits the plain number.',
)}
${section(
  'States',
  example({
    html: `
<baroni-number-field label="Disabled" value="3" disabled></baroni-number-field>
<baroni-number-field label="Read only" value="3" readonly></baroni-number-field>
<baroni-number-field label="Seats" value="12" error-text="Only 10 seats left."></baroni-number-field>`,
    stack: true,
  }),
)}
${section(
  'Best practices',
  doDont(
    'Use it for quantities and amounts, with a range when there is one.',
    'Use it for codes made of digits, such as card numbers or ZIP codes; use a text field with inputmode="numeric".',
  ),
)}
${referenceSections(tag)}
`;
