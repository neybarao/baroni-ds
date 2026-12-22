import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-range-slider';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-range-slider id="rs-price" label="Price" min="0" max="500" step="10" value-start="100" value-end="300" show-value></baroni-range-slider>
<script>
  customElements.whenDefined('baroni-range-slider').then(() => {
    document.getElementById('rs-price').valueFormatter = (v) => '$' + v;
  });
</script>`,
  }),
  'Two thumbs on one track: <code>value-start</code> and <code>value-end</code> set the range, and a thumb stops at the other one. Each thumb is a native slider, so arrows, Page Up/Down, Home and End work. <code>valueFormatter</code> formats the display and what screen readers say.',
)}
${section(
  'Labels and forms',
  example({
    html: `
<form>
  <baroni-range-slider label="Noites" name="nights" min="1" max="14" value-start="3" value-end="7" start-label="Mínimo" end-label="Máximo" show-value></baroni-range-slider>
</form>`,
  }),
  'Translate the thumb names with <code>start-label</code> and <code>end-label</code>. The form receives the start and the end as two entries with the same <code>name</code> (<code>formData.getAll(\'nights\')</code>).',
)}
${section(
  'Tick marks',
  example({
    html: `
<baroni-range-slider label="Score" min="0" max="100" step="25" value-start="25" value-end="75" tick-step="25" tick-labels></baroni-range-slider>`,
  }),
  'Same as the slider: <code>tick-step</code> draws decorative marks and <code>tick-labels</code> writes the values under them.',
)}
${section(
  'Best practices',
  doDont(
    'Use it for filters where a rough range is enough, such as price or distance, and show the values with show-value.',
    'Use it when people need exact numbers: pair it with two number fields or use them instead.',
  ),
)}
${referenceSections([tag])}
`;
