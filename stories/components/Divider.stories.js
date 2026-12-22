import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-divider/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A thin rule that separates groups of content, with an optional short label.';

export default { title: 'Components/Divider', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { orientation: 'horizontal', strong: false, label: '' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  render: (a) =>
    page(
      'Divider',
      intro,
      html`<div class="bf-card" style="display:flex;flex-direction:${a.orientation === 'vertical' ? 'row' : 'column'};gap:var(--baroni-space-md);max-inline-size:24rem">
        <span>First group</span><baroni-divider orientation=${a.orientation} ?strong=${a.strong}>${a.label}</baroni-divider><span>Second group</span>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Divider overview',
      intro,
      html`
        ${section(
          'Horizontal',
          html`Default and ${code('strong')}.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-divider data-case="default"></baroni-divider>
            <baroni-divider data-case="strong" strong></baroni-divider>
          </div>`,
        )}
        ${section(
          'With a label',
          'The label is read as text; the lines are hidden from assistive technology.',
          html`<div style="max-inline-size:24rem"><baroni-divider data-case="label">or</baroni-divider></div>`,
        )}
        ${section(
          'Vertical',
          'Takes the height of its flex row.',
          html`<div data-row style="display:flex;align-items:center;gap:var(--baroni-space-sm)">
            <span>Edit</span><baroni-divider data-case="vertical" orientation="vertical"></baroni-divider><span>Share</span><baroni-divider orientation="vertical"></baroni-divider><span>Delete</span>
          </div>`,
        )}
        ${section(
          'Decorative',
          html`${code('decorative')} hides it when headings already show the grouping.`,
          html`<div style="max-inline-size:24rem"><baroni-divider data-case="decorative" decorative></baroni-divider></div>`,
        )}
      `,
      'Components',
    ),
};
