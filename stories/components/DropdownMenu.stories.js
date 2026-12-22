import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-dropdown-menu/index.ts';
import '../../packages/components/src/atoms/baroni-menu-item/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A list of actions opened from a button. Works fully with the keyboard: arrows, Home, End, typing a letter, Enter and Escape.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center;padding-block:var(--baroni-space-lg)">${content}</div>`;
const log = (e) => {
  const out = e.currentTarget.closest('[data-demo]')?.querySelector('output');
  if (out) out.value = `Chose: ${e.detail.value}`;
};
const items = html`
  <baroni-menu-item icon="edit" value="edit">Edit</baroni-menu-item>
  <baroni-menu-item icon="share" value="share">Share</baroni-menu-item>
  <baroni-menu-item icon="download" value="download">Download</baroni-menu-item>
  <baroni-menu-item icon="archive" value="archive" disabled>Archive</baroni-menu-item>
  <hr />
  <baroni-menu-item icon="delete" value="delete" variant="danger">Delete</baroni-menu-item>
`;

export default { title: 'Components/Dropdown menu', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { placement: 'bottom-start' },
  argTypes: { placement: { control: 'select', options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end'] } },
  render: (a) =>
    page(
      'Dropdown menu',
      intro,
      row(html`<baroni-dropdown-menu placement=${a.placement}>
        <baroni-button slot="trigger" variant="secondary" icon-end="chevron-down" type="button">Actions</baroni-button>
        ${items}
      </baroni-dropdown-menu>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Dropdown menu overview',
      intro,
      html`
        ${section(
          'Default',
          html`Choosing an item fires ${code('baroni-select')} with its ${code('value')}, closes the menu and returns focus to the button. Use ${code('<hr>')} between groups.`,
          html`<div data-demo style="display:flex;gap:var(--baroni-space-lg);align-items:center;padding-block:var(--baroni-space-lg)">
            <baroni-dropdown-menu data-default @baroni-select=${log}>
              <baroni-button slot="trigger" variant="secondary" icon-end="chevron-down" type="button">Actions</baroni-button>
              ${items}
            </baroni-dropdown-menu>
            <output class="bf-code"></output>
          </div>`,
        )}
        ${section(
          'Icon-only trigger',
          html`Give the button a ${code('label')}; the menu takes its name from it. ${code('bottom-end')} keeps the menu inside the edge of a card.`,
          html`<div style="display:flex;justify-content:flex-end;padding-block:var(--baroni-space-lg)"><baroni-dropdown-menu data-icon placement="bottom-end">
            <baroni-button slot="trigger" variant="ghost" icon-only icon-start="more-horizontal" label="More actions" type="button"></baroni-button>
            <baroni-menu-item>Rename</baroni-menu-item>
            <baroni-menu-item>Duplicate</baroni-menu-item>
            <baroni-menu-item>Move to folder</baroni-menu-item>
          </baroni-dropdown-menu></div>`,
        )}
        ${section(
          'Shortcut hints',
          html`Put a hint in the ${code('end')} slot of an item.`,
          row(html`<baroni-dropdown-menu>
            <baroni-button slot="trigger" variant="secondary" type="button">Edit</baroni-button>
            <baroni-menu-item>Undo<span slot="end">Ctrl+Z</span></baroni-menu-item>
            <baroni-menu-item>Redo<span slot="end">Ctrl+Y</span></baroni-menu-item>
          </baroni-dropdown-menu>`),
        )}
        ${section(
          'Checkable items',
          html`${code('type="checkbox"')} items turn an option on or off and keep the menu open. ${code('type="radio"')} items with the same ${code('name')} pick one choice and close the menu. Separate groups with ${code('<hr>')}.`,
          row(html`<baroni-dropdown-menu data-check>
            <baroni-button slot="trigger" variant="secondary" type="button">View</baroni-button>
            <baroni-menu-item type="checkbox" checked value="grid">Show grid</baroni-menu-item>
            <baroni-menu-item type="checkbox" value="rulers">Show rulers</baroni-menu-item>
            <hr />
            <baroni-menu-item type="radio" name="sort" checked value="name">Sort by name</baroni-menu-item>
            <baroni-menu-item type="radio" name="sort" value="date">Sort by date</baroni-menu-item>
            <baroni-menu-item type="radio" name="sort" value="size">Sort by size</baroni-menu-item>
          </baroni-dropdown-menu>`),
        )}
        ${section(
          'Submenus',
          html`Nest a ${code('baroni-dropdown-menu')} whose trigger is a ${code('<baroni-menu-item slot="trigger">')}. It opens to the side with Arrow Right, Enter, a click or hovering its item; Arrow Left or Escape goes back.`,
          row(html`<baroni-dropdown-menu data-sub>
            <baroni-button slot="trigger" variant="secondary" type="button">File</baroni-button>
            <baroni-menu-item value="new">New</baroni-menu-item>
            <baroni-dropdown-menu>
              <baroni-menu-item slot="trigger" icon="share">Share</baroni-menu-item>
              <baroni-menu-item value="email">Email</baroni-menu-item>
              <baroni-menu-item value="link">Copy link</baroni-menu-item>
              <baroni-dropdown-menu>
                <baroni-menu-item slot="trigger">More apps</baroni-menu-item>
                <baroni-menu-item value="chat">Chat</baroni-menu-item>
                <baroni-menu-item value="notes">Notes</baroni-menu-item>
              </baroni-dropdown-menu>
            </baroni-dropdown-menu>
            <baroni-menu-item value="rename">Rename</baroni-menu-item>
          </baroni-dropdown-menu>`),
        )}
        ${section(
          'Links',
          html`Items with ${code('href')} open the address when chosen.`,
          row(html`<baroni-dropdown-menu data-links>
            <baroni-button slot="trigger" variant="secondary" type="button">Help</baroni-button>
            <baroni-menu-item href="#docs" icon="info">Documentation</baroni-menu-item>
            <baroni-menu-item href="#shortcuts">Keyboard shortcuts</baroni-menu-item>
          </baroni-dropdown-menu>`),
        )}
      `,
      'Components',
    ),
};
