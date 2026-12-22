import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-skeleton/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A pulsing placeholder that shows where content will appear while it loads.';

export default { title: 'Components/Skeleton', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { shape: 'text', lines: 3 },
  argTypes: { shape: { control: 'inline-radio', options: ['text', 'rect', 'circle'] } },
  render: (a) => page('Skeleton', intro, html`<div class="bf-card" style="max-inline-size:24rem"><baroni-skeleton shape=${a.shape} lines=${a.lines}></baroni-skeleton></div>`, 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Skeleton overview',
      intro,
      html`
        ${section(
          'Shapes',
          html`${code('text')} lines follow the surrounding font size; ${code('rect')} and ${code('circle')} take the size you give them.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-skeleton data-shape="text" lines="3"></baroni-skeleton>
            <baroni-skeleton data-shape="rect" shape="rect"></baroni-skeleton>
            <baroni-skeleton data-shape="circle" shape="circle"></baroni-skeleton>
          </div>`,
        )}
        ${section(
          'Text follows the font',
          'The same three lines at 14px and 24px.',
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <div style="font-size:var(--baroni-text-sm-size)"><baroni-skeleton data-font="sm" lines="2"></baroni-skeleton></div>
            <div style="font-size:var(--baroni-text-2xl-size)"><baroni-skeleton data-font="2xl" lines="2"></baroni-skeleton></div>
          </div>`,
        )}
        ${section(
          'Loading a card',
          html`The region carries ${code('aria-busy="true"')} and a hidden status; the skeletons are hidden from assistive technology.`,
          html`<div data-region aria-busy="true" style="display:flex;gap:var(--baroni-space-md);align-items:center;max-inline-size:24rem;padding:var(--baroni-space-md);border:1px solid var(--baroni-color-border-subtle);border-radius:var(--baroni-radius-lg)">
            <span role="status" style="position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap">Loading profile</span>
            <baroni-skeleton shape="circle"></baroni-skeleton>
            <div style="flex:1"><baroni-skeleton lines="2"></baroni-skeleton></div>
          </div>`,
        )}
      `,
      'Components',
    ),
};
