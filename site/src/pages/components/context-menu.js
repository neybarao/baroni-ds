import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-context-menu';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    html: `<baroni-context-menu label="File actions">
  <div slot="trigger" tabindex="0" style="display: grid; place-items: center; block-size: 10rem; border: 1px dashed var(--baroni-color-border-default); border-radius: var(--baroni-radius-lg)">
    report.pdf (right-click me)
  </div>
  <baroni-menu-item icon="edit" value="rename">Rename</baroni-menu-item>
  <baroni-menu-item icon="download" value="download">Download</baroni-menu-item>
  <baroni-dropdown-menu>
    <baroni-menu-item slot="trigger" icon="share">Share</baroni-menu-item>
    <baroni-menu-item value="share-link">Copy link</baroni-menu-item>
    <baroni-menu-item value="share-email">Send by email</baroni-menu-item>
  </baroni-dropdown-menu>
  <hr />
  <baroni-menu-item icon="delete" value="delete" variant="danger">Delete</baroni-menu-item>
</baroni-context-menu>`,
  }),
  'Put the area in the <code>trigger</code> slot and the actions as <code>baroni-menu-item</code> elements. A right-click on the area opens the menu at the pointer; from the keyboard, focus the area (or something inside it) and press Shift+F10 or the Menu key. The menu works like <code>baroni-dropdown-menu</code>: the same items (checkbox, radio, links, danger), separators, submenus and keyboard, and the same <code>baroni-select</code> event. Escape closes it and returns focus where it was.',
)}
${section(
  'Best practices',
  doDont(
    'Use it for actions on the thing under the pointer (a file, a row, a selection) where people expect a right-click, and offer every action elsewhere too, such as in a More menu or a toolbar.',
    'Put actions only in the context menu (people may never find them), or replace the browser menu on text and links where people want copy or open in a new tab.',
  ),
)}
${referenceSections([tag, 'baroni-menu-item'])}
`;
