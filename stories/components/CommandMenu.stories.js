import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-command-menu/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A search box over a list of actions, in a modal dialog. Press Ctrl+K (⌘K on Mac) or the button.';

export default { title: 'Components/Command menu', parameters: { layout: 'fullscreen' } };

const items = () => html`
  <baroni-command-group label="Navigation">
    <baroni-command-item icon="home" value="home" shortcut="G H">Go to home</baroni-command-item>
    <baroni-command-item icon="inbox" value="inbox" shortcut="G I">Go to inbox</baroni-command-item>
    <baroni-command-item icon="calendar" value="calendar" keywords="schedule events">Go to calendar</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Actions">
    <baroni-command-item icon="add" value="new-project" keywords="create add">New project</baroni-command-item>
    <baroni-command-item icon="person-add" value="invite" keywords="team member">Invite people</baroni-command-item>
    <baroni-command-item icon="archive" value="archive" disabled>Archive project</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Settings">
    <baroni-command-item icon="settings" value="settings" shortcut="⌘ ,">Open settings</baroni-command-item>
    <baroni-command-item icon="dark-mode" value="theme" keywords="dark light mode appearance">Switch theme</baroni-command-item>
  </baroni-command-group>
`;

const demo = (id, shortcut = '') => html`
  <baroni-button variant="secondary" icon-start="search" @click=${(e) => e.target.nextElementSibling.show()} data-open=${id}>Search commands</baroni-button>
  <baroni-command-menu
    data-m=${id}
    shortcut=${shortcut}
    @baroni-select=${(e) => {
      document.querySelector(`[data-out="${id}"]`).textContent = `Chosen: ${e.detail.value}`;
    }}
  >
    ${items()}
  </baroni-command-menu>
  <p data-out=${id} style="margin-block:var(--baroni-space-sm)">Chosen: none</p>
`;

export const Playground = {
  render: () => page('Command menu', intro, demo('playground', 'k'), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Command menu',
      intro,
      html`
        ${section('Default', html`Groups of items with icons and shortcuts. ${code('shortcut="k"')} opens it with Ctrl+K or ⌘K.`, demo('default', 'k'))}
      `,
      'Components',
    ),
};

export const Open = {
  parameters: { controls: { disable: true } },
  render: () => page('Command menu', 'The menu as it looks when open.', html`<baroni-command-menu data-m="open" open>${items()}</baroni-command-menu>`, 'Components'),
};
