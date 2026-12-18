import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-tab-panel/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'The content of one tab. baroni-tabs sets active on the panel of the selected tab; the others are hidden.';

export default { title: 'Components/Tab panel', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tab panel',
      intro,
      html`${section(
        'Active and hidden',
        html`Only the panel with ${code('active')} is shown.`,
        html`<div style="padding-block:var(--baroni-space-lg)">
          <baroni-tab-panel data-panel="active" name="one" active><p style="margin:0">Active panel</p></baroni-tab-panel>
          <baroni-tab-panel data-panel="hidden" name="two"><p style="margin:0">Hidden panel</p></baroni-tab-panel>
        </div>`,
      )}`,
      'Components',
    ),
};
