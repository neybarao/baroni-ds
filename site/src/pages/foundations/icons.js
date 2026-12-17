import { section, example, codeBlock, table, code } from '../../lib/html.js';
import { iconNames } from '../../lib/data.js';

export const description = `${iconNames.length.toLocaleString('en-US')} icons from Baroni Icons, drawn on a 24px grid and loaded as a font.`;

export const body = () => `
${section(
  'Usage',
  `${example({
    html: `
<baroni-icon name="home"></baroni-icon>
<baroni-icon name="bell" variant="filled"></baroni-icon>
<baroni-icon name="calendar" variant="duotone"></baroni-icon>
<baroni-icon name="search" label="Search"></baroni-icon>`,
  })}
<p>Icons are decorative by default (hidden from screen readers). Add <code>label</code> only when the icon means something on its own. See the <a href="../../components/icon/">Icon component</a> for every option.</p>`,
)}
${section(
  'Styles and sizes',
  `${example({
    html: `
<baroni-icon name="star" size="xs"></baroni-icon>
<baroni-icon name="star" size="sm"></baroni-icon>
<baroni-icon name="star" size="md"></baroni-icon>
<baroni-icon name="star" size="lg"></baroni-icon>
<baroni-icon name="star" size="xl"></baroni-icon>
<baroni-icon name="star" size="xl" variant="duotone"></baroni-icon>
<baroni-icon name="star" size="xl" variant="filled"></baroni-icon>`,
  })}
${table(['Size', 'px'], ['xs 16', 'sm 20', 'md 24', 'lg 32', 'xl 40'].map((s) => s.split(' ')).map(([a, b]) => [code(a), b]))}`,
)}
${section(
  'All icons',
  `<div class="icon-tools">
  <label class="search" style="inline-size:100%"><baroni-icon name="search" size="sm"></baroni-icon><span class="sr-only">Filter icons</span><input type="search" placeholder="Filter ${iconNames.length} icons" data-filter="icons" autocomplete="off"></label>
  <span class="muted" data-filter-count="icons" aria-live="polite">${iconNames.length} icons</span>
</div>
<p class="muted" data-copy-status aria-live="polite">Click an icon to copy its tag.</p>
<div class="icon-grid">${iconNames
    .map((n) => `<button type="button" class="icon-tile" data-filter-item="icons" data-name="${n}" data-copy='&lt;baroni-icon name="${n}"&gt;&lt;/baroni-icon&gt;' title="${n}"><baroni-icon name="${n}"></baroni-icon><span>${n}</span></button>`)
    .join('')}</div>`,
  'Names are fixed: use only names from this list (the <code>ICON_NAMES</code> export). Unknown names render nothing.',
)}
${section(
  'Source',
  `<p>Icons come from <a href="https://www.neybarao.com/baroni-icons/">Baroni Icons</a> (MIT license), a separate project. The design system loads a pinned release of the icon font from a CDN and never changes the icons. To self-host the fonts:</p>
${codeBlock(`import { registerIconFonts } from '@neybarao/baroni-components/icon';
registerIconFonts('/fonts/baroni-icons/');`, 'js')}`,
)}
`;
