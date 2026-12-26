import { section, table, code, esc, codeBlock } from '../../lib/html.js';
import { group, motion } from '../../lib/data.js';

export const description = 'Short, calm transitions and ready-made animations for any element. Durations and easings are tokens, and reduced motion is respected everywhere.';

const demo = (t, easing = 'var(--baroni-motion-easing-standard)', label) => `<div class="motion-demo" style="--demo-duration:var(${t.cssVar});--demo-easing:${easing}">
  <div><code>${label ?? t.name.split('.').pop()}</code><div class="muted">${esc(t.value)}</div></div>
  <div class="motion-track"><span class="motion-dot"></span></div>
  <baroni-button size="sm" variant="secondary" type="button" data-motion-play>Play</baroni-button>
</div>`;

const kind = (k) => `<div class="animate-grid">${Object.entries(motion.animations)
  .filter(([, a]) => a.kind === k)
  .map(
    ([name, a]) => `<div class="animate-demo">
  <div class="animate-box"></div>
  <div><code>${name}</code><div class="muted">${esc(a.description)}</div></div>
  <baroni-button size="sm" variant="secondary" type="button" data-animate-play="${name}">Play<span class="sr-only"> ${name}</span></baroni-button>
</div>`,
  )
  .join('')}</div>`;

export const body = () => `
${section(
  'Durations',
  group('motion.duration').map((t) => demo(t)).join(''),
  'Use <code>sm</code> and <code>md</code> for hover and focus, <code>lg</code> for elements that enter, <code>xl</code> and up only for large surfaces.',
)}
${section(
  'Easings',
  group('motion.easing').map((t) => demo({ cssVar: '--baroni-motion-duration-2xl', value: esc(t.value) }, `var(${t.cssVar})`, t.name.split('.').pop())).join(''),
  '<code>standard</code> for changes on screen, <code>enter</code> for things that appear, <code>exit</code> for things that leave. <code>spring</code> passes the end point once and settles: keep it for small, playful entrances.',
)}
${section(
  'Ready-made animations',
  `${codeBlock(`import '@neybarao/baroni-components/motion.css';`, 'js')}
${codeBlock(`<div data-animate="rise">Any element</div>
<baroni-badge data-animate="pop">New</baroni-badge>`)}
<h3>Entrances</h3>${kind('entrance')}
<h3>Exits</h3>${kind('exit')}
<h3>Attention</h3>${kind('attention')}`,
  'Load one stylesheet and add <code>data-animate</code> to any element, a Baroni component or not. The animation plays when the element appears.',
)}
${section(
  'Lists in sequence',
  `<div class="animate-stage"><ul class="animate-list" data-animate-children="rise" data-animate-when="visible"><li>Orders</li><li>Customers</li><li>Invoices</li><li>Reports</li></ul>
<baroni-button size="sm" variant="secondary" type="button" data-animate-replay>Play again</baroni-button></div>
${codeBlock(`<ul data-animate-children="rise">
  <li>Orders</li>
  <li>Customers</li>
  <li>Invoices</li>
</ul>`)}`,
  '<code>data-animate-children</code> plays the entrance on each child, one after the other. From the 12th child on they enter together, so a long list never keeps people waiting.',
)}
${section(
  'On scroll',
  `${codeBlock(`<section data-animate="rise" data-animate-when="visible">…</section>`)}
${codeBlock(`import { revealOnScroll } from '@neybarao/baroni-components/motion';

revealOnScroll(); // once per page; elements added later are included`, 'js')}
<p>Each element plays once. If the script does not run, the content is simply there. Leave <code>data-animate-when</code> out of what is on screen when the page opens: it could show for a moment before it animates.</p>`,
  'The list above waited until you scrolled to it.',
)}
${section(
  'From a script',
  `${codeBlock(`import { animate } from '@neybarao/baroni-components/motion';

await animate(card, 'scale-out');
card.remove();

animate(form, 'shake'); // together with an error text`, 'js')}`,
  '<code>animate()</code> plays an animation now and resolves when it ends. After an exit the element stays hidden, so it can be removed without a flash.',
)}
${section(
  'Adjust an animation',
  `${table(['CSS property', 'Default'], Object.entries(motion.cssProperties).map(([name, d]) => [code(name), esc(d.replace(/^Default /, ''))]))}
${codeBlock(`.hero {
  --baroni-animate-duration: var(--baroni-motion-duration-xl);
  --baroni-animate-distance: var(--baroni-motion-distance-lg);
}`, 'css')}`,
  'Set these on the element or on any parent. An element that comes from the end can widen the page while it moves: put <code>overflow-x: clip</code> on its section.',
)}
${section(
  'Reduced motion',
  `<p>When the user asks the system for reduced motion, every <code>motion.duration.*</code> and <code>motion.stagger.*</code> token becomes <code>0ms</code>, so components stop animating with no extra code. Ready-made animations jump to the final state, and nothing stays hidden waiting for the scroll. Essential progress loops (like the button spinner) use <code>motion.loop.*</code> instead: they keep moving, but slower.</p>
${table(['Token', 'Value'], group('motion.loop').map((t) => [code(t.cssVar), esc(t.value)]))}
${codeBlock(`.panel {
  transition: opacity var(--baroni-motion-duration-lg) var(--baroni-motion-easing-enter);
}`, 'css')}`,
)}
`;
