import { section, table, code, esc, codeBlock } from '../../lib/html.js';
import { group } from '../../lib/data.js';

export const description = 'Short, calm transitions. Durations and easings are tokens, and reduced motion is respected everywhere.';

const demo = (t, easing = 'var(--baroni-motion-easing-standard)', label) => `<div class="motion-demo" style="--demo-duration:var(${t.cssVar});--demo-easing:${easing}">
  <div><code>${label ?? t.name.split('.').pop()}</code><div class="muted">${esc(t.value)}</div></div>
  <div class="motion-track"><span class="motion-dot"></span></div>
  <baroni-button size="sm" variant="secondary" type="button" data-motion-play>Play</baroni-button>
</div>`;

export const body = () => `
${section(
  'Durations',
  group('motion.duration').map((t) => demo(t)).join(''),
  'Use <code>sm</code> and <code>md</code> for hover and focus, <code>lg</code> for elements that enter, <code>xl</code> and up only for large surfaces.',
)}
${section(
  'Easings',
  group('motion.easing').map((t) => demo({ cssVar: '--baroni-motion-duration-2xl', value: esc(t.value) }, `var(${t.cssVar})`, t.name.split('.').pop())).join(''),
  '<code>standard</code> for changes on screen, <code>enter</code> for things that appear, <code>exit</code> for things that leave.',
)}
${section(
  'Reduced motion',
  `<p>When the user asks the system for reduced motion, every <code>motion.duration.*</code> token becomes <code>0ms</code>, so components stop animating with no extra code. Essential progress loops (like the button spinner) use <code>motion.loop.*</code> instead: they keep moving, but slower.</p>
${table(['Token', 'Value'], group('motion.loop').map((t) => [code(t.cssVar), esc(t.value)]))}
${codeBlock(`.panel {
  transition: opacity var(--baroni-motion-duration-lg) var(--baroni-motion-easing-enter);
}`, 'css')}`,
)}
`;
