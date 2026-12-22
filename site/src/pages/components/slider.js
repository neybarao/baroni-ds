import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-slider';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-slider label="Volume" value="40" show-value></baroni-slider>
<baroni-slider label="Maximum price" min="0" max="500" step="50" value="200" show-value help-text="Steps of 50."></baroni-slider>`,
    stack: true,
  }),
  'A slider always has a value: without <code>value</code> it starts in the middle, like the native input. Values set from code are clamped to the range and snapped to the step.',
)}
${section(
  'Formatting the value',
  example({
    html: `
<baroni-slider id="opacity" label="Opacity" value="80" show-value></baroni-slider>
<script type="module">
  await customElements.whenDefined('baroni-slider');
  document.getElementById('opacity').valueFormatter = (v) => v + '%';
</script>`,
  }),
  '<code>valueFormatter</code> formats the visible value and sets <code>aria-valuetext</code>, so screen readers say "80%" instead of "80".',
)}
${section(
  'Tick marks',
  example({
    html: `
<baroni-slider label="Rating" min="0" max="10" value="6" tick-step="1"></baroni-slider>
<baroni-slider label="Size" min="0" max="100" step="25" value="50" tick-step="25" tick-labels></baroni-slider>`,
    stack: true,
  }),
  '<code>tick-step</code> draws a mark every so many units, from <code>min</code> to <code>max</code>; <code>tick-labels</code> writes the value under each mark (formatted by <code>valueFormatter</code>). Marks are decorative and hidden from screen readers, which announce the value itself. Use marks when the steps mean something, such as a rating; leave them off for a smooth range like volume.',
)}
${section(
  'States',
  example({
    html: `
<baroni-slider label="Disabled" value="30" disabled></baroni-slider>
<baroni-slider label="Budget" value="90" error-text="Above your monthly limit."></baroni-slider>`,
    stack: true,
  }),
)}
${section(
  'Best practices',
  doDont(
    'Use a slider when the rough position matters more than the exact number, and show the value when it does matter.',
    'Use a slider for exact values over a wide range; pair it with a number field or use a text field.',
  ),
)}
${referenceSections(tag)}
`;
