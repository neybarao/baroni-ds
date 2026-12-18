import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-popover/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import '../../packages/components/src/atoms/baroni-checkbox/index.ts';
import '../../packages/components/src/atoms/baroni-text-field/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A floating panel next to its trigger, opened by a click. Escape or a click outside closes it.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center;padding-block:var(--baroni-space-lg)">${content}</div>`;
const filters = html`<div style="display:grid;gap:var(--baroni-space-sm);min-inline-size:14rem">
  <baroni-checkbox label="Only open issues" checked></baroni-checkbox>
  <baroni-checkbox label="Assigned to me"></baroni-checkbox>
  <baroni-checkbox label="Has a pull request"></baroni-checkbox>
</div>`;

export default { title: 'Components/Popover', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { placement: 'bottom-start', label: 'Filters' },
  argTypes: { placement: { control: 'select', options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end'] } },
  render: (a) =>
    page(
      'Popover',
      intro,
      row(html`<baroni-popover placement=${a.placement} label=${a.label}>
        <baroni-button slot="trigger" variant="secondary" icon-start="filter" type="button">Filters</baroni-button>
        ${filters}
      </baroni-popover>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Popover overview',
      intro,
      html`
        ${section(
          'Default',
          html`Put the trigger in the ${code('trigger')} slot and the content in the default slot. Always set ${code('label')}.`,
          row(html`<baroni-popover data-default label="Filters">
            <baroni-button slot="trigger" variant="secondary" icon-start="filter" type="button">Filters</baroni-button>
            ${filters}
          </baroni-popover>`),
        )}
        ${section(
          'Placements',
          html`${code('bottom-start')} (default) aligns the panel with the start edge of the trigger. When there is no room, it flips.`,
          row(['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end'].map((p) => html`<baroni-popover data-placement=${p} placement=${p} label=${p}>
            <baroni-button slot="trigger" variant="secondary" type="button">${p}</baroni-button>
            <p style="margin:0;inline-size:12rem">Panel placed ${p}.</p>
          </baroni-popover>`)),
        )}
        ${section(
          'Focus',
          html`On open, focus moves to the element with ${code('autofocus')}, or to the panel. Closing returns focus to the trigger.`,
          row(html`<baroni-popover data-form label="Invite people" placement="bottom-start">
            <baroni-button slot="trigger" type="button">Invite</baroni-button>
            <form style="display:grid;gap:var(--baroni-space-sm);inline-size:18rem" @submit=${(e) => { e.preventDefault(); e.target.closest('baroni-popover').hide(); }}>
              <baroni-text-field label="Email" type="email" autofocus></baroni-text-field>
              <baroni-button size="sm">Send invite</baroni-button>
            </form>
          </baroni-popover>`),
        )}
      `,
      'Components',
    ),
};
