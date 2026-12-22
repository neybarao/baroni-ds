import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-context-menu/index.ts';
import '../../packages/components/src/molecules/baroni-dropdown-menu/index.ts';
import '../../packages/components/src/atoms/baroni-menu-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Right-click the area (or focus it and press Shift+F10 or the Menu key) to open its menu.';

export default { title: 'Components/Context menu', parameters: { layout: 'fullscreen' } };

const area = (id) => html`<baroni-context-menu
  data-c=${id}
  label="File actions"
  @baroni-select=${(e) => {
    document.querySelector(`[data-out="${id}"]`).textContent = `Chosen: ${e.detail.value}`;
  }}
>
  <div
    slot="trigger"
    tabindex="0"
    data-area=${id}
    style="display:grid;place-items:center;block-size:12rem;max-inline-size:28rem;border:var(--baroni-border-width-sm) dashed var(--baroni-color-border-default);border-radius:var(--baroni-radius-lg);color:var(--baroni-color-text-secondary)"
  >
    report.pdf (right-click me)
  </div>
  <baroni-menu-item icon="edit" value="rename">Rename</baroni-menu-item>
  <baroni-menu-item icon="download" value="download">Download</baroni-menu-item>
  <baroni-dropdown-menu>
    <baroni-menu-item slot="trigger" icon="share">Share</baroni-menu-item>
    <baroni-menu-item value="share-link">Copy link</baroni-menu-item>
    <baroni-menu-item value="share-email">Send by email</baroni-menu-item>
  </baroni-dropdown-menu>
  <baroni-menu-item icon="archive" value="archive" disabled>Archive</baroni-menu-item>
  <hr />
  <baroni-menu-item icon="delete" value="delete" variant="danger">Delete</baroni-menu-item>
</baroni-context-menu>
<p data-out=${id} style="margin-block:var(--baroni-space-sm)">Chosen: none</p>`;

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Context menu',
      intro,
      html`${section('Default', html`Menu items, a submenu, a disabled item and a separator. The ${code('trigger')} slot holds the area.`, area('default'))}`,
      'Components',
    ),
};
