import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-spinner/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A turning circle for a short wait of unknown length.';

export default { title: 'Components/Spinner', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Loading', size: 'md' },
  argTypes: { size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] } },
  render: (a) => page('Spinner', intro, html`<div class="bf-card"><baroni-spinner label=${a.label} size=${a.size}></baroni-spinner></div>`, 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Spinner overview',
      intro,
      html`
        ${section(
          'Sizes',
          html`16 to 40px, the icon sizes. The default ${code('label')} is "Loading".`,
          html`<div style="display:flex;gap:var(--baroni-space-lg);align-items:center">
            ${['xs', 'sm', 'md', 'lg', 'xl'].map((s) => html`<baroni-spinner data-size=${s} size=${s}></baroni-spinner>`)}
          </div>`,
        )}
        ${section('Custom label', 'Say what loads when it helps.', html`<baroni-spinner data-label label="Loading comments"></baroni-spinner>`)}
      `,
      'Components',
    ),
};
