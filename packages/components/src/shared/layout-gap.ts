import { css } from 'lit';

/**
 * Maps the `gap` attribute of layout primitives to the space scale. The host sets `gap: var(--_gap, <default token>)`.
 */
export const gapStyles = css`
  :host([gap='none']) {
    --_gap: var(--baroni-space-none);
  }
  :host([gap='3xs']) {
    --_gap: var(--baroni-space-3xs);
  }
  :host([gap='2xs']) {
    --_gap: var(--baroni-space-2xs);
  }
  :host([gap='xs']) {
    --_gap: var(--baroni-space-xs);
  }
  :host([gap='sm']) {
    --_gap: var(--baroni-space-sm);
  }
  :host([gap='md']) {
    --_gap: var(--baroni-space-md);
  }
  :host([gap='lg']) {
    --_gap: var(--baroni-space-lg);
  }
  :host([gap='xl']) {
    --_gap: var(--baroni-space-xl);
  }
  :host([gap='2xl']) {
    --_gap: var(--baroni-space-2xl);
  }
  :host([gap='3xl']) {
    --_gap: var(--baroni-space-3xl);
  }
`;

export type SpaceStep = 'none' | '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
