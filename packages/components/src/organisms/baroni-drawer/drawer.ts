import { css } from 'lit';
import { defineElement } from '../../shared/baroni-element.js';
import { BaroniModal } from '../baroni-modal/modal.js';

export type DrawerPlacement = 'end' | 'start' | 'bottom';

/**
 * `<baroni-drawer>` is a modal panel that slides in from an edge of the screen: filters, details, navigation on small screens.
 *
 * @summary Modal side panel (or bottom sheet) on the native `<dialog>`: same behavior as baroni-modal, attached to an edge.
 *
 * @attr open - Whether the drawer is open. Set it to open or close the drawer from code.
 * @attr heading - Title of the drawer. It also names the dialog for screen readers.
 * @attr label - Accessible name when there is no visible heading.
 * @attr placement - Edge it comes from: `end` (default, right in left-to-right pages), `start` or `bottom`.
 * @attr size - `sm`, `md` (default) or `lg`: widths of 20, 25 and 35em for side drawers; maximum heights of 40, 60 and 90% of the screen for bottom sheets.
 * @attr hide-close - Hides the close button in the header. Escape still closes the drawer.
 * @attr close-label - Accessible name of the close button. Default "Close" (translate it).
 * @attr static-backdrop - A click on the backdrop does not close the drawer.
 *
 * @slot - Body content. It scrolls when tall.
 * @slot heading - Rich heading (replaces `heading`).
 * @slot footer - Actions, usually buttons, aligned to the end. Put the primary action last.
 *
 * @csspart dialog - The native `<dialog>` (the panel).
 * @csspart header - Heading and close button.
 * @csspart heading - The heading.
 * @csspart close - The close button.
 * @csspart body - Wrapper of the default slot.
 * @csspart footer - Wrapper of the footer slot.
 *
 * @fires baroni-request-close - Before the drawer closes from Escape, the backdrop, the close button or `hide()`. `detail: { source }`. Cancelable.
 * @fires baroni-show - After the drawer opens.
 * @fires baroni-hide - After the drawer closes.
 */
export class BaroniDrawer extends BaroniModal {
  static override properties = {
    ...BaroniModal.properties,
    placement: { reflect: true },
  };

  declare placement: DrawerPlacement;

  static override styles = [
    ...BaroniModal.styles,
    css`
      :host {
        --_max: 25em;
        --_off-x: 100%;
        --_off-y: 0;
      }
      :host([size='sm']) {
        --_max: 20em;
      }
      :host([size='lg']) {
        --_max: 35em;
      }
      :host(:dir(rtl)),
      :host([placement='start']) {
        --_off-x: -100%;
      }
      :host([placement='start']:dir(rtl)) {
        --_off-x: 100%;
      }
      [part='dialog'] {
        inline-size: min(var(--_max), 100vw);
        block-size: 100dvh;
        max-block-size: none;
        margin-block: 0;
        margin-inline: auto 0;
        border: none;
        border-inline-start: var(--baroni-modal-border-width) solid var(--baroni-modal-border-default);
        border-radius: 0;
        transform: translate(var(--_off-x), var(--_off-y));
      }
      :host([placement='start']) [part='dialog'] {
        margin-inline: 0 auto;
        border-inline-start: none;
        border-inline-end: var(--baroni-modal-border-width) solid var(--baroni-modal-border-default);
      }
      :host([placement='bottom']) {
        --_off-x: 0;
        --_off-y: 100%;
        --_max-block: 60dvh;
      }
      :host([placement='bottom'][size='sm']) {
        --_max-block: 40dvh;
      }
      :host([placement='bottom'][size='lg']) {
        --_max-block: 90dvh;
      }
      :host([placement='bottom']) [part='dialog'] {
        inline-size: 100vw;
        block-size: auto;
        max-block-size: var(--_max-block);
        margin: auto 0 0;
        border: none;
        border-block-start: var(--baroni-modal-border-width) solid var(--baroni-modal-border-default);
        border-start-start-radius: var(--baroni-modal-radius);
        border-start-end-radius: var(--baroni-modal-radius);
      }
      [part='dialog'][open] {
        transform: none;
      }
      @starting-style {
        [part='dialog'][open] {
          transform: translate(var(--_off-x), var(--_off-y));
        }
      }
    `,
  ];

  constructor() {
    super();
    this.placement = 'end';
  }
}

defineElement('baroni-drawer', BaroniDrawer);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-drawer': BaroniDrawer;
  }
}
