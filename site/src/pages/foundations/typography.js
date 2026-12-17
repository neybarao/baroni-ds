import { section, table, code, esc, codeBlock } from '../../lib/html.js';
import { byName, group, px } from '../../lib/data.js';

export const description = 'Geist for text and Geist Mono for code. Sizes use T-shirt names; line-heights are always multiples of 4.';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'];
const headings = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

const row = (label, size, lh, sample, extra = '') => `<div class="type-row">
  <div><code>${label}</code><div class="meta">${px(size)} / ${px(lh)}</div></div>
  <div class="type-sample" style="font-size:var(${size.cssVar});line-height:var(${lh.cssVar});${extra}">${esc(sample)}</div>
</div>`;

export const body = () => `
${section(
  'Typefaces',
  `${table(
    ['Token', 'Use', 'Sample'],
    [
      [code('--baroni-font-family-sans'), 'Interface and body text', '<span style="font-family:var(--baroni-font-family-sans);font-size:var(--baroni-text-xl-size)">Geist Aa Bb 123</span>'],
      [code('--baroni-font-family-mono'), 'Code, values, tabular data', '<span style="font-family:var(--baroni-font-family-mono);font-size:var(--baroni-text-xl-size)">Geist Mono 0O 1l</span>'],
    ],
  )}
<p>Both are licensed under the SIL Open Font License 1.1, which allows commercial use. A custom typeface may replace them later by changing <code>font.family.*</code>.</p>`,
)}
${section(
  'Headings',
  headings
    .map((h) => row(h, byName[`heading.${h}.size`], byName[`heading.${h}.line-height`], 'Design with intent', `font-weight:var(--baroni-heading-weight);letter-spacing:var(--baroni-heading-letter-spacing)`))
    .join(''),
  `All headings use weight ${byName['heading.weight'].value} and a slightly tighter letter spacing. Heading levels are aliases of text sizes.`,
)}
${section(
  'Text sizes',
  sizes.map((s) => row(`text.${s}`, byName[`text.${s}.size`], byName[`text.${s}.line-height`], 'The quick brown fox jumps over the lazy dog')).join(''),
  'Body text is <code>md</code> (16px). Use <code>sm</code> for secondary text and <code>xs</code> only for captions and labels.',
)}
${section(
  'Weights',
  table(
    ['Token', 'Value', 'Sample'],
    group('text.weight').map((t) => [code(t.cssVar), esc(t.value), `<span style="font-weight:var(${t.cssVar});font-size:var(--baroni-text-lg-size)">Baroni</span>`]),
  ),
)}
${section(
  'Usage',
  codeBlock(`.title {
  font-size: var(--baroni-heading-h3-size);
  line-height: var(--baroni-heading-h3-line-height);
  font-weight: var(--baroni-heading-weight);
}
.body {
  font-family: var(--baroni-font-family-sans);
  font-size: var(--baroni-text-md-size);
  line-height: var(--baroni-text-md-line-height);
}`, 'css'),
)}
`;
