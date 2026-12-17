import { html } from 'lit';
import { ICON_NAMES, ICON_FONT_RELEASE } from '../../packages/components/src/atoms/baroni-icon/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro =
  'Draws one icon from the Baroni Icons font. Line and duotone use the variable stroke font, so their weight can match the text. ' +
  `Pinned font release ${ICON_FONT_RELEASE.version}, ${ICON_NAMES.length} icons.`;

const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:end">${content}</div>`;
const cell = (content, caption) =>
  html`<figure style="margin:0;display:grid;justify-items:center;gap:var(--baroni-space-xs)">
    ${content}<figcaption class="bf-muted">${caption}</figcaption>
  </figure>`;

export default {
  title: 'Components/Icon',
  parameters: { layout: 'fullscreen' },
};

export const Playground = {
  args: { name: 'folder-open', variant: 'line', size: 'xl', weight: 400, label: '', flipRtl: false },
  argTypes: {
    name: { control: 'select', options: ICON_NAMES },
    variant: { control: 'inline-radio', options: ['line', 'filled', 'duotone'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl', 'inherit'] },
    weight: { control: { type: 'range', min: 100, max: 900, step: 50 } },
    label: { control: 'text' },
    flipRtl: { control: 'boolean' },
  },
  render: (a) =>
    page(
      'Icon',
      intro,
      html`<div class="bf-card" style="display:grid;place-items:center;min-block-size:12rem">
          <baroni-icon name=${a.name} variant=${a.variant} size=${a.size} weight=${a.weight} label=${a.label} ?flip-rtl=${a.flipRtl}></baroni-icon>
        </div>
        <p class="bf-text" style="margin-block-start:var(--baroni-space-md)">
          ${code(`<baroni-icon name="${a.name}" variant="${a.variant}" size="${a.size}"${a.weight !== 400 ? ` weight="${a.weight}"` : ''}${a.label ? ` label="${a.label}"` : ''}${a.flipRtl ? ' flip-rtl' : ''}></baroni-icon>`)}
        </p>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Icon overview',
      intro,
      html`
        ${section(
          'Variants',
          'Line is the default. Duotone adds a fill layer at 26% opacity under the outline.',
          row(['line', 'filled', 'duotone'].map((v) => cell(html`<baroni-icon name="folder-open" variant=${v} size="xl"></baroni-icon>`, v))),
        )}
        ${section(
          'Sizes',
          'Sizes come from the icon size tokens. Inherit uses 1em, so the icon follows the font size around it.',
          row([
            ...['xs', 'sm', 'md', 'lg', 'xl'].map((s) => cell(html`<baroni-icon name="home" size=${s}></baroni-icon>`, `${s}`)),
            cell(html`<span style="font-size:var(--baroni-text-2xl-size)"><baroni-icon name="home" size="inherit"></baroni-icon> Text</span>`, 'inherit'),
          ]),
        )}
        ${section(
          'Weight',
          'Line and duotone accept weights from 100 to 900. 400 is the standard 1.8px stroke at 24px. Filled has one weight.',
          row([100, 300, 400, 600, 900].map((w) => cell(html`<baroni-icon name="settings" size="xl" weight=${w}></baroni-icon>`, String(w)))),
        )}
        ${section(
          'Color',
          html`The icon uses the text color by default. ${code('--baroni-icon-color')} changes it, and ${code('--baroni-icon-duotone-color')} gives the duotone fill its own color.`,
          row([
            cell(html`<baroni-icon name="heart" variant="duotone" size="xl" style="color:var(--baroni-color-feedback-danger-text)"></baroni-icon>`, 'danger'),
            cell(html`<baroni-icon name="check-circle" variant="duotone" size="xl" style="color:var(--baroni-color-feedback-success-text)"></baroni-icon>`, 'success'),
            cell(
              html`<baroni-icon name="star" variant="duotone" size="xl" style="--baroni-icon-color:var(--baroni-color-text-primary);--baroni-icon-duotone-color:var(--baroni-color-feedback-warning-solid);--baroni-icon-duotone-opacity:1"></baroni-icon>`,
              'custom fill',
            ),
            cell(html`<baroni-icon name="info" size="xl" style="color:var(--baroni-color-text-brand)"></baroni-icon>`, 'brand'),
          ]),
        )}
        ${section(
          'Right-to-left',
          html`Add ${code('flip-rtl')} to directional icons, such as arrows and chevrons, so they point the other way in right-to-left pages.`,
          row([
            cell(html`<div dir="ltr"><baroni-icon name="arrow-right" size="lg" flip-rtl></baroni-icon></div>`, 'ltr'),
            cell(html`<div dir="rtl"><baroni-icon name="arrow-right" size="lg" flip-rtl></baroni-icon></div>`, 'rtl'),
          ]),
        )}
        ${section(
          'Accessibility',
          html`Without ${code('label')} the icon is decorative and hidden from screen readers (use this next to visible text). Give it a ${code('label')} only when it carries meaning on its own. Icon-only buttons get their label on the button, not the icon.`,
          html``,
        )}
      `,
      'Components',
    ),
};

export const Catalog = {
  parameters: { controls: { disable: true } },
  render: () => {
    const filter = (e) => {
      const q = e.target.value.trim().toLowerCase();
      for (const el of e.target.closest('.bf-page').querySelectorAll('[data-icon]')) el.hidden = q !== '' && !el.dataset.icon.includes(q);
    };
    return page(
      'Icon catalog',
      `All ${ICON_NAMES.length} names in the pinned font release. Type to filter, then use the exact name in the name attribute.`,
      html`<input
          type="search"
          placeholder="Search icons"
          aria-label="Search icons"
          @input=${filter}
          style="inline-size:100%;max-inline-size:24rem;margin-block-end:var(--baroni-space-lg);padding:var(--baroni-space-xs) var(--baroni-space-sm);font:inherit;color:inherit;background:var(--baroni-color-background-surface);border:var(--baroni-border-width-sm) solid var(--baroni-color-border-default);border-radius:var(--baroni-radius-md)"
        />
        <div style="display:grid;gap:var(--baroni-space-xs);grid-template-columns:repeat(auto-fill,minmax(8rem,1fr))">
          ${ICON_NAMES.map(
            (n) => html`<div data-icon=${n} class="bf-card" style="display:grid;justify-items:center;gap:var(--baroni-space-xs);padding:var(--baroni-space-sm)">
              <baroni-icon name=${n}></baroni-icon><span class="bf-muted" style="text-align:center;overflow-wrap:anywhere">${n}</span>
            </div>`,
          )}
        </div>`,
      'Components',
    );
  },
};
