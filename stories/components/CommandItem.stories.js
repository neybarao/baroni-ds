import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-command-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One command menu action. Shown here outside a command menu so each state is visible.';
const list = (content) => html`<div role="listbox" aria-label="Commands" style="display:grid;gap:var(--baroni-space-3xs);inline-size:22rem;padding-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Command item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Command item',
      intro,
      html`${section(
        'States',
        html`Default, ${code('active')} (set by the menu), with a ${code('shortcut')}, and ${code('disabled')}.`,
        list(html`
          <baroni-command-item data-k="default" icon="home">Go to home</baroni-command-item>
          <baroni-command-item data-k="active" icon="inbox" active>Go to inbox</baroni-command-item>
          <baroni-command-item data-k="shortcut" icon="settings" shortcut="⌘ ,">Open settings</baroni-command-item>
          <baroni-command-item data-k="disabled" icon="archive" disabled>Archive project</baroni-command-item>
          <baroni-command-item data-k="plain" value="custom" keywords="extra words">No icon</baroni-command-item>
        `),
      )}`,
      'Components',
    ),
};
