import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-command-group/index.ts';
import { page, section } from '../foundations/_shared.js';

const intro = 'A labeled group of command menu actions. Shown here outside a command menu.';

export default { title: 'Components/Command group', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Command group',
      intro,
      html`${section(
        'Group',
        'The label names the group for screen readers.',
        html`<div role="listbox" aria-label="Commands" style="inline-size:22rem;padding-block:var(--baroni-space-lg)">
          <baroni-command-group data-g="nav" label="Navigation">
            <baroni-command-item icon="home">Go to home</baroni-command-item>
            <baroni-command-item icon="inbox">Go to inbox</baroni-command-item>
          </baroni-command-group>
        </div>`,
      )}`,
      'Components',
    ),
};
