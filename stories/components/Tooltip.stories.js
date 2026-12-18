import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-tooltip/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A short hint that appears when the trigger is hovered or focused with the keyboard. It never holds essential information.';
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-xl);align-items:center;padding-block:var(--baroni-space-2xl);justify-content:center">${content}</div>`;

export default { title: 'Components/Tooltip', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { content: 'Copy link', placement: 'top', disabled: false },
  argTypes: { placement: { control: 'inline-radio', options: ['top', 'bottom', 'start', 'end'] } },
  render: (a) =>
    page(
      'Tooltip',
      intro,
      row(html`<baroni-tooltip content=${a.content} placement=${a.placement} ?disabled=${a.disabled}>
        <baroni-button variant="secondary" icon-only icon-start="link" label="Copy link" type="button"></baroni-button>
      </baroni-tooltip>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tooltip overview',
      intro,
      html`
        ${section(
          'Placements',
          html`${code('top')} (default), ${code('bottom')}, ${code('start')} and ${code('end')}. When there is no room, the tooltip flips to the opposite side.`,
          row(['top', 'bottom', 'start', 'end'].map((p) => html`<baroni-tooltip data-placement=${p} placement=${p} content="Tooltip on ${p}">
            <baroni-button variant="secondary" type="button">${p}</baroni-button>
          </baroni-tooltip>`)),
        )}
        ${section(
          'Icon-only buttons',
          html`The button keeps its own ${code('label')}; the tooltip shows it to sighted users and adds nothing for screen readers if the text is the same.`,
          row([
            html`<baroni-tooltip data-icon content="Edit"><baroni-button variant="ghost" icon-only icon-start="edit" label="Edit" type="button"></baroni-button></baroni-tooltip>`,
            html`<baroni-tooltip content="Share"><baroni-button variant="ghost" icon-only icon-start="share" label="Share" type="button"></baroni-button></baroni-tooltip>`,
            html`<baroni-tooltip content="Delete"><baroni-button variant="ghost" icon-only icon-start="delete" label="Delete" type="button"></baroni-button></baroni-tooltip>`,
          ]),
        )}
        ${section(
          'Native trigger and rich text',
          html`Any focusable element works. Use the ${code('content')} slot for formatted text.`,
          row(html`<baroni-tooltip data-native placement="bottom">
            <button type="button">Native button</button>
            <span slot="content">Visible to <strong>everyone</strong> in the workspace</span>
          </baroni-tooltip>`),
        )}
      `,
      'Components',
    ),
};
