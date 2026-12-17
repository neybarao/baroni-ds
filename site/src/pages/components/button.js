import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-button';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section(
  'Import',
  importSnippet(tag),
)}
${section(
  'Variants',
  `${example({
    html: `
<baroni-button>Primary</baroni-button>
<baroni-button variant="secondary" type="button">Secondary</baroni-button>
<baroni-button variant="tertiary" type="button">Tertiary</baroni-button>
<baroni-button variant="ghost" type="button">Ghost</baroni-button>
<baroni-button variant="link" href="#variants">Link</baroni-button>`,
  })}
<ul>
  <li><strong>Primary</strong>: the main action of a view. Use one per view.</li>
  <li><strong>Secondary</strong>: other actions next to a primary one.</li>
  <li><strong>Tertiary</strong>: soft emphasis, for actions that should stand out less than primary.</li>
  <li><strong>Ghost</strong>: toolbars and dense layouts.</li>
  <li><strong>Link</strong>: actions inside text. Always underlined.</li>
</ul>`,
)}
${section(
  'Sizes',
  example({
    html: `
<baroni-button size="sm" type="button">Small</baroni-button>
<baroni-button size="md" type="button">Medium</baroni-button>
<baroni-button size="lg" type="button">Large</baroni-button>`,
  }),
  'Heights are 32, 40 and 48px in the default density. They follow the density mode.',
)}
${section(
  'With icons',
  example({
    html: `
<baroni-button icon-start="upload" type="button">Upload</baroni-button>
<baroni-button variant="secondary" icon-end="arrow-right" type="button">Next</baroni-button>
<baroni-button variant="ghost" icon-only icon-start="settings" label="Settings" type="button"></baroni-button>
<baroni-button variant="secondary" icon-only icon-start="search" label="Search" type="button"></baroni-button>`,
  }),
  'Icon-only buttons need <code>label</code>, which becomes their accessible name.',
)}
${section(
  'States',
  example({
    html: `
<baroni-button loading type="button">Saving</baroni-button>
<baroni-button disabled type="button">Disabled</baroni-button>
<baroni-button variant="secondary" disabled type="button">Disabled</baroni-button>`,
  }),
  '<code>loading</code> shows a spinner, keeps focus and ignores clicks. <code>disabled</code> removes the button from the tab order.',
)}
${section(
  'Full width',
  example({ layout: 'stack', html: `<baroni-button full-width type="button">Continue</baroni-button>` }),
)}
${section(
  'In a form',
  example({
    layout: 'stack',
    html: `
<form onsubmit="event.preventDefault(); this.querySelector('output').value = 'Submitted'">
  <baroni-text-field label="Email" type="email" name="email" required></baroni-text-field>
  <p style="display:flex;gap:var(--baroni-space-sm);align-items:center">
    <baroni-button>Subscribe</baroni-button>
    <baroni-button variant="ghost" type="reset">Reset</baroni-button>
    <output></output>
  </p>
</form>`,
  }),
  'Buttons are form-associated: <code>type</code> defaults to <code>submit</code>, like a native button. Use <code>type="button"</code> for actions outside forms.',
)}
${section(
  'Best practices',
  doDont('Start labels with a verb: "Save changes", "Create project".', 'Use vague labels like "OK" or "Click here", or put two primary buttons side by side.'),
)}
${referenceSections(tag)}
`;
