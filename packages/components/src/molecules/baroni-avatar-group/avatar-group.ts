import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-avatar/avatar.js';
import type { BaroniAvatar, AvatarSize, AvatarShape } from '../../atoms/baroni-avatar/avatar.js';

/**
 * `<baroni-avatar-group>` stacks avatars with a small overlap and can collapse the rest into a "+N" avatar.
 *
 * @summary Overlapping row of avatars with an optional "+N" overflow.
 *
 * @attr label - Accessible name of the group, for example "Project members".
 * @attr size - Size given to every avatar in the group: `xs`, `sm`, `md` (default), `lg` or `xl`.
 * @attr shape - Shape given to every avatar: `circle` (default) or `square`.
 * @attr max - Shows at most this many avatars. The others are hidden and counted in a "+N" avatar. 0 shows all.
 * @attr more-label - Accessible text of the "+N" avatar. `{count}` is replaced by the number hidden. Default "{count} more".
 *
 * @slot - `<baroni-avatar>` elements.
 *
 * @csspart base - The row.
 * @csspart overflow - The "+N" avatar.
 *
 * @cssprop --baroni-avatar-ring-color - Ring that separates overlapping avatars. Set it to the surface behind the group (default: canvas).
 */
export class BaroniAvatarGroup extends BaroniElement {
  static override properties = {
    label: {},
    size: { reflect: true },
    shape: { reflect: true },
    max: { type: Number },
    moreLabel: { attribute: 'more-label' },
    _hidden: { state: true },
  };

  declare label: string;
  declare size: AvatarSize;
  declare shape: AvatarShape;
  declare max: number;
  declare moreLabel: string;
  declare _hidden: number;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      /* Each avatar overlaps the previous one by a set amount per size (D70, D134). */
      :host {
        display: inline-flex;
        vertical-align: middle;
        --_overlap: calc(-1 * var(--baroni-avatar-overlap-md));
      }
      :host([size='xs']) {
        --_overlap: calc(-1 * var(--baroni-avatar-overlap-xs));
      }
      :host([size='sm']) {
        --_overlap: calc(-1 * var(--baroni-avatar-overlap-sm));
      }
      :host([size='lg']) {
        --_overlap: calc(-1 * var(--baroni-avatar-overlap-lg));
      }
      :host([size='xl']) {
        --_overlap: calc(-1 * var(--baroni-avatar-overlap-xl));
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
      }
      ::slotted(baroni-avatar),
      [part='overflow'] {
        border-radius: var(--baroni-avatar-radius-circle);
        box-shadow: 0 0 0 var(--baroni-avatar-ring-width) var(--baroni-avatar-ring-color);
      }
      :host([shape='square']) ::slotted(baroni-avatar),
      :host([shape='square']) [part='overflow'] {
        border-radius: var(--baroni-avatar-radius-square);
      }
      ::slotted(baroni-avatar:not(:first-child)),
      [part='overflow'] {
        margin-inline-start: var(--_overlap);
      }
      ::slotted([data-overflow-hidden]) {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.size = 'md';
    this.shape = 'circle';
    this.max = 0;
    this.moreLabel = '{count} more';
    this._hidden = 0;
  }

  private _avatars(): BaroniAvatar[] {
    return [...this.children].filter((c): c is BaroniAvatar => c.localName === 'baroni-avatar');
  }

  private _sync = () => {
    const avatars = this._avatars();
    const limit = this.max > 0 && avatars.length > this.max ? this.max : avatars.length;
    avatars.forEach((a, i) => {
      a.size = this.size;
      a.shape = this.shape;
      a.toggleAttribute('data-overflow-hidden', i >= limit);
    });
    this._hidden = avatars.length - limit;
  };

  override updated(changed: Map<string, unknown>) {
    if (changed.has('size') || changed.has('shape') || changed.has('max')) this._sync();
  }

  override render() {
    const more = this.moreLabel.replace('{count}', String(this._hidden));
    return html`<div part="base" role="group" aria-label=${this.label || nothing}>
      <slot @slotchange=${this._sync}></slot>
      ${this._hidden > 0
        ? html`<baroni-avatar part="overflow" size=${this.size} shape=${this.shape} name=${more} initials="+${this._hidden}"></baroni-avatar>`
        : nothing}
    </div>`;
  }
}

defineElement('baroni-avatar-group', BaroniAvatarGroup);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-avatar-group': BaroniAvatarGroup;
  }
}
