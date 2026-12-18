import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-tab/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One tab of a tab list. Shown here outside baroni-tabs so every state is visible at once.';
const row = (content) => html`<div role="tablist" aria-label="States" style="display:flex;gap:var(--baroni-tabs-gap);border-block-end:var(--baroni-tabs-border-width) solid var(--baroni-tabs-border-default);margin-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Tab', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tab',
      intro,
      html`${section(
        'States',
        html`Default, ${code('selected')} (text color and indicator line), ${code('disabled')}, and with an ${code('icon')}.`,
        row(html`
          <baroni-tab data-state="default">Default</baroni-tab>
          <baroni-tab data-state="selected" selected>Selected</baroni-tab>
          <baroni-tab data-state="disabled" disabled>Disabled</baroni-tab>
          <baroni-tab data-state="icon" icon="bell">With icon</baroni-tab>
        `),
      )}`,
      'Components',
    ),
};
