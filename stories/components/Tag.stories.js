import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-tag/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A compact keyword, filter or chosen value. Removable tags fire an event and let the app update its list.';

export default { title: 'Components/Tag', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Design', variant: 'neutral', size: 'md', removable: true, disabled: false, icon: '' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'brand'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: (a) =>
    page(
      'Tag',
      intro,
      html`<div class="bf-card"><baroni-tag variant=${a.variant} size=${a.size} icon=${a.icon} ?removable=${a.removable} ?disabled=${a.disabled}>${a.label}</baroni-tag></div>`,
      'Components',
    ),
};

const removeAndRefocus = (e) => {
  const li = e.target.closest('li');
  const list = li.parentElement;
  const items = [...list.children];
  const i = items.indexOf(li);
  li.remove();
  const next = list.children[i] ?? list.children[i - 1];
  (next?.querySelector('baroni-tag')?.shadowRoot.querySelector('[part="remove"]') ?? list.closest('[data-filters]').querySelector('[data-empty]'))?.focus();
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tag overview',
      intro,
      html`
        ${section(
          'Variants and sizes',
          html`${code('neutral')} for keywords, ${code('brand')} for active filters and chosen values.`,
          html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-sm);align-items:center">
            <baroni-tag data-case="neutral">Design</baroni-tag>
            <baroni-tag data-case="brand" variant="brand">Research</baroni-tag>
            <baroni-tag data-case="sm" size="sm">Small</baroni-tag>
            <baroni-tag data-case="icon" icon="calendar">This week</baroni-tag>
            <baroni-tag data-case="disabled" disabled removable>Archived</baroni-tag>
          </div>`,
        )}
        ${section(
          'Removable filters',
          html`Pressing remove (or Delete/Backspace on it) fires ${code('baroni-remove')}. This demo removes the tag and moves focus to the next one.`,
          html`<div data-filters>
            <ul role="list" aria-label="Active filters" style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-xs);list-style:none;margin:0;padding:0" @baroni-remove=${removeAndRefocus}>
              <li><baroni-tag variant="brand" removable>Status: open</baroni-tag></li>
              <li><baroni-tag variant="brand" removable>Owner: me</baroni-tag></li>
              <li><baroni-tag variant="brand" removable>Label: bug</baroni-tag></li>
            </ul>
            <button data-empty type="button" style="margin-block-start:var(--baroni-space-sm)">Add filter</button>
          </div>`,
        )}
      `,
      'Components',
    ),
};
