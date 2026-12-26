import { html } from 'lit';
import '../../packages/components/src/motion/motion.css';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { animate, revealOnScroll } from '../../packages/components/src/motion/index.ts';
import spec from '../../packages/components/src/motion/motion.json';
import { page, section, code } from './_shared.js';

export default {
  title: 'Foundations/Animations',
  parameters: { controls: { disable: true } },
};

const box = 'inline-size:4rem;block-size:4rem;border-radius:var(--baroni-radius-md);background:var(--baroni-color-brand-default)';
const demo = (name) => html`<div style="display:grid;gap:var(--baroni-space-sm);justify-items:center">
  <div data-box=${name} style=${box}></div>
  <baroni-button size="sm" variant="secondary" type="button" @click=${(e) => animate(e.currentTarget.previousElementSibling, name)}>${name}</baroni-button>
</div>`;
const kind = (k) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-xl)">${Object.keys(spec.animations).filter((n) => spec.animations[n].kind === k).map(demo)}</div>`;

export const Animations = {
  render: () => {
    // After the story is on the page.
    setTimeout(() => {
      window.stopReveal = revealOnScroll();
    });
    window.animate = animate;
    return page(
      'Animations',
      html`Ready-made animations for any element: ${code('data-animate')}, ${code('data-animate-children')} and ${code('data-animate-when')}.`,
      html`
        ${section('Entrances', '', kind('entrance'))}
        ${section('Exits', 'The element stays hidden after an exit. Play an entrance to bring it back.', kind('exit'))}
        ${section('Attention', 'Play once.', kind('attention'))}
        ${section(
          'In sequence, on scroll',
          'Each item enters a little after the one before, when the list scrolls into view.',
          html`<div style="block-size:100vh"></div>
            <ul data-testid="list" data-animate-children="rise" data-animate-when="visible" style="display:grid;gap:var(--baroni-space-xs);padding:0;list-style:none">
              ${Array.from({ length: 14 }, (_, i) => html`<li>Item ${i + 1}</li>`)}
            </ul>`,
        )}
      `,
    );
  },
};
