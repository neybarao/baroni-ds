import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'square';

/** Up to two initials from a name: first letter of the first and the last word. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = [...words[0]][0] ?? '';
  const last = words.length > 1 ? [...words[words.length - 1]][0] ?? '' : '';
  return (first + last).toLocaleUpperCase();
}

/**
 * `<baroni-avatar>` shows a person or an entity as a photo, their initials, or a generic icon.
 *
 * @summary Photo, initials or icon that stands for a person or an entity, in five sizes.
 *
 * @attr src - Image URL. When it is missing or fails to load, the avatar shows the initials of `name`, then an icon.
 * @attr name - Name of the person or entity. Used as the accessible name and to make the initials.
 * @attr initials - Initials to show instead of the ones made from `name`.
 * @attr size - `xs`, `sm`, `md` (default), `lg` or `xl`. 24, 32, 40, 48 and 64px. Does not follow density.
 * @attr shape - `circle` (default, people) or `square` (teams, organizations, projects).
 * @attr decorative - Hides the avatar from assistive technology, for when the name is already next to it.
 *
 * @csspart base - The avatar box.
 * @csspart image - The image.
 * @csspart initials - The initials text.
 * @csspart icon - The fallback icon.

 */
export class BaroniAvatar extends BaroniElement {
  static override properties = {
    src: {},
    name: {},
    initials: {},
    size: { reflect: true },
    shape: { reflect: true },
    decorative: { type: Boolean, reflect: true },
    _failed: { state: true },
  };

  declare src: string;
  declare name: string;
  declare initials: string;
  declare size: AvatarSize;
  declare shape: AvatarShape;
  declare decorative: boolean;
  declare _failed: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_size: var(--baroni-avatar-size-md);
        --_font-size: var(--baroni-avatar-font-size-md);
        --_icon-size: var(--baroni-avatar-icon-size-md);
        --_radius: var(--baroni-avatar-radius-circle);
        display: inline-flex;
        vertical-align: middle;
        flex: none;
      }
      :host([size='xs']) {
        --_size: var(--baroni-avatar-size-xs);
        --_font-size: var(--baroni-avatar-font-size-xs);
        --_icon-size: var(--baroni-avatar-icon-size-xs);
      }
      :host([size='sm']) {
        --_size: var(--baroni-avatar-size-sm);
        --_font-size: var(--baroni-avatar-font-size-sm);
        --_icon-size: var(--baroni-avatar-icon-size-sm);
      }
      :host([size='lg']) {
        --_size: var(--baroni-avatar-size-lg);
        --_font-size: var(--baroni-avatar-font-size-lg);
        --_icon-size: var(--baroni-avatar-icon-size-lg);
      }
      :host([size='xl']) {
        --_size: var(--baroni-avatar-size-xl);
        --_font-size: var(--baroni-avatar-font-size-xl);
        --_icon-size: var(--baroni-avatar-icon-size-xl);
      }
      :host([shape='square']) {
        --_radius: var(--baroni-avatar-radius-square);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_size);
        block-size: var(--_size);
        border-radius: var(--_radius);
        overflow: hidden;
        background: var(--baroni-avatar-background-default);
        color: var(--baroni-avatar-text-default);
        font-size: var(--_font-size);
        line-height: 1;
        font-weight: var(--baroni-avatar-font-weight);
        user-select: none;
      }
      [part='image'] {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
        font-size: var(--_icon-size);
      }
    `,
  ];

  constructor() {
    super();
    this.src = '';
    this.name = '';
    this.initials = '';
    this.size = 'md';
    this.shape = 'circle';
    this.decorative = false;
    this._failed = false;
  }

  override willUpdate(changed: Map<string, unknown>) {
    if (changed.has('src')) this._failed = false;
  }

  override render() {
    const label = this.name.trim();
    const letters = this.initials || initialsOf(this.name);
    let content;
    if (this.src && !this._failed) {
      content = html`<img part="image" src=${this.src} alt="" @error=${() => (this._failed = true)} />`;
    } else if (letters) {
      content = html`<span part="initials" aria-hidden="true">${letters}</span>`;
    } else {
      content = html`<baroni-icon part="icon" name="profile" size="inherit" aria-hidden="true"></baroni-icon>`;
    }
    const hidden = this.decorative || !label;
    return html`<span
      part="base"
      role=${hidden ? nothing : 'img'}
      aria-label=${hidden ? nothing : label}
      aria-hidden=${hidden ? 'true' : nothing}
      >${content}</span
    >`;
  }
}

defineElement('baroni-avatar', BaroniAvatar);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-avatar': BaroniAvatar;
  }
}
