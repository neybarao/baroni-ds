import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-segment/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One option of a segmented control. Shown here outside the control so every state is visible at once.';
const track = (content) =>
  html`<div role="radiogroup" aria-label="States" style="display:inline-flex;gap:var(--baroni-segmented-gap);padding:var(--baroni-segmented-track-padding);border:var(--baroni-segmented-border-width) solid var(--baroni-segmented-border-default);border-radius:var(--baroni-segmented-radius);background:var(--baroni-segmented-background-default)">${content}</div>`;

export default { title: 'Components/Segment', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Segment',
      intro,
      html`${section(
        'States',
        html`Default, ${code('checked')} (tint, brand border and text), ${code('disabled')}, with an ${code('icon')}, and icon-only with ${code('label')}.`,
        track(html`
          <baroni-segment data-state="default" value="a">Default</baroni-segment>
          <baroni-segment data-state="checked" value="b" checked>Checked</baroni-segment>
          <baroni-segment data-state="disabled" value="c" disabled>Disabled</baroni-segment>
          <baroni-segment data-state="icon" value="d" icon="list">With icon</baroni-segment>
          <baroni-segment data-state="icon-only" value="e" icon="grid" label="Grid"></baroni-segment>
        `),
      )}`,
      'Components',
    ),
};
