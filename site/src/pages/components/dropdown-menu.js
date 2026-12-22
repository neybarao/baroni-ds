import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-dropdown-menu';
export const description = spec(tag).summary;
export const meta = specMeta(tag) + specMeta('baroni-menu-item');

export const body = () => `
${section('Import', importSnippet(tag) + '<p>The menu import also registers <code>&lt;baroni-menu-item&gt;</code>.</p>')}
${section(
  'Default',
  example({
    html: `
<baroni-dropdown-menu>
  <baroni-button slot="trigger" variant="secondary" icon-end="chevron-down" type="button">Actions</baroni-button>
  <baroni-menu-item icon="edit" value="edit">Edit</baroni-menu-item>
  <baroni-menu-item icon="share" value="share">Share</baroni-menu-item>
  <baroni-menu-item icon="archive" value="archive" disabled>Archive</baroni-menu-item>
  <hr>
  <baroni-menu-item icon="delete" value="delete" variant="danger">Delete</baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
  'Choosing an item fires <code>baroni-select</code> with <code>detail.value</code>, closes the menu and returns focus to the button. Use <code>&lt;hr&gt;</code> between groups.',
)}
${section(
  'Icon-only trigger',
  example({
    html: `
<baroni-dropdown-menu placement="bottom-end">
  <baroni-button slot="trigger" variant="ghost" icon-only icon-start="more-horizontal" label="More actions" type="button"></baroni-button>
  <baroni-menu-item>Rename</baroni-menu-item>
  <baroni-menu-item>Duplicate</baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
  'The menu takes its accessible name from the trigger, or from <code>label</code>.',
)}
${section(
  'Shortcut hints',
  example({
    html: `
<baroni-dropdown-menu>
  <baroni-button slot="trigger" variant="secondary" type="button">Edit</baroni-button>
  <baroni-menu-item>Undo<span slot="end">Ctrl+Z</span></baroni-menu-item>
  <baroni-menu-item>Redo<span slot="end">Ctrl+Y</span></baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
)}
${section(
  'Checkable items',
  example({
    html: `
<baroni-dropdown-menu>
  <baroni-button slot="trigger" variant="secondary" type="button">View</baroni-button>
  <baroni-menu-item type="checkbox" checked value="grid">Show grid</baroni-menu-item>
  <baroni-menu-item type="checkbox" value="rulers">Show rulers</baroni-menu-item>
  <hr />
  <baroni-menu-item type="radio" name="sort" checked value="name">Sort by name</baroni-menu-item>
  <baroni-menu-item type="radio" name="sort" value="date">Sort by date</baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
  '<code>type="checkbox"</code> items turn an option on or off and keep the menu open, so people can change several. <code>type="radio"</code> items with the same <code>name</code> pick one choice and close the menu. <code>baroni-select</code> reports the new <code>detail.checked</code>; cancel it to undo the change. Separate groups with <code>&lt;hr&gt;</code>.',
)}
${section(
  'Submenus',
  example({
    html: `
<baroni-dropdown-menu>
  <baroni-button slot="trigger" variant="secondary" type="button">File</baroni-button>
  <baroni-menu-item>New</baroni-menu-item>
  <baroni-dropdown-menu>
    <baroni-menu-item slot="trigger" icon="share">Share</baroni-menu-item>
    <baroni-menu-item>Email</baroni-menu-item>
    <baroni-menu-item>Copy link</baroni-menu-item>
  </baroni-dropdown-menu>
  <baroni-menu-item>Rename</baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
  'Nest a <code>baroni-dropdown-menu</code> whose trigger is a <code>&lt;baroni-menu-item slot="trigger"&gt;</code>. The item gets a chevron and opens the submenu beside it; choosing an item at any level fires one <code>baroni-select</code> and closes every level. Keep it to one or two levels.',
)}
${section(
  'Links',
  example({
    html: `
<baroni-dropdown-menu>
  <baroni-button slot="trigger" variant="secondary" type="button">Help</baroni-button>
  <baroni-menu-item href="#keyboard" icon="info">Keyboard shortcuts</baroni-menu-item>
  <baroni-menu-item href="https://github.com/neybarao/baroni-ds" target="_blank">Source code</baroni-menu-item>
</baroni-dropdown-menu>`,
  }),
  'An item with <code>href</code> opens the address after <code>baroni-select</code>; <code>target="_blank"</code> opens a new tab.',
)}
${section(
  'Keyboard',
  `<table><thead><tr><th>Key</th><th>Action</th></tr></thead><tbody>
<tr><td>Enter, Space, ArrowDown</td><td>On the button: open the menu on the first item</td></tr>
<tr><td>ArrowUp</td><td>On the button: open the menu on the last item</td></tr>
<tr><td>ArrowDown, ArrowUp</td><td>Next or previous item, wrapping around</td></tr>
<tr><td>Home, End</td><td>First or last item</td></tr>
<tr><td>A letter</td><td>Next item that starts with it</td></tr>
<tr><td>Enter, Space</td><td>Choose the item</td></tr>
<tr><td>ArrowRight, Enter, Space</td><td>On a submenu item: open the submenu on its first item (ArrowLeft in right-to-left pages)</td></tr>
<tr><td>ArrowLeft</td><td>In a submenu: close it and return to its item</td></tr>
<tr><td>Escape</td><td>Close the current level and return to its button or item</td></tr>
<tr><td>Tab</td><td>Close every level and move on</td></tr>
</tbody></table>`,
)}
${section(
  'Best practices',
  doDont('Use a menu for actions. Put destructive actions last, with variant="danger".', 'Use a menu to pick a form value. Use a <a href="../select/">select</a> instead.'),
)}
${referenceSections([tag, 'baroni-menu-item'])}
`;
