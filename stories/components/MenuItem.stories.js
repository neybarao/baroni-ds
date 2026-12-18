import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-menu-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One action inside a dropdown menu. Shown here outside a menu so every state is visible at once.';
const box = (content) => html`<div style="display:grid;inline-size:16rem;padding:var(--baroni-menu-padding);border:var(--baroni-menu-border-width) solid var(--baroni-menu-border-default);border-radius:var(--baroni-menu-radius);background:var(--baroni-menu-background-default)">${content}</div>`;

export default { title: 'Components/Menu item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Menu item',
      intro,
      html`
        ${section(
          'States',
          html`The focused item (keyboard or pointer) gets the hover background. ${code('variant="danger"')} is for destructive actions.`,
          box(html`
            <baroni-menu-item data-state="default" icon="edit">Edit</baroni-menu-item>
            <baroni-menu-item data-state="focus" icon="share">Share (focused)</baroni-menu-item>
            <baroni-menu-item data-state="disabled" icon="archive" disabled>Archive</baroni-menu-item>
            <baroni-menu-item data-state="end">Undo<span slot="end">Ctrl+Z</span></baroni-menu-item>
            <baroni-menu-item data-state="danger" icon="delete" variant="danger">Delete</baroni-menu-item>
          `),
        )}
      `,
      'Components',
    ),
  play: ({ canvasElement }) => canvasElement.querySelector('[data-state="focus"]')?.focus(),
};
