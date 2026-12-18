// Helpers shared by overlay components (tooltip, popover, dropdown menu).

/** Elements that take keyboard focus. */
export const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** Reads a duration custom property ("500ms", "0.5s", "0s") as milliseconds. */
export function durationMs(el: Element, name: string): number {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return v.endsWith('ms') ? n : n * 1000;
}

/** First element assigned to a slot of `root`. `name` empty = default slot. */
export function slotted(root: ParentNode, name = ''): (HTMLElement & { updateComplete?: Promise<unknown> }) | undefined {
  const slot = root.querySelector<HTMLSlotElement>(name ? `slot[name="${name}"]` : 'slot:not([name])');
  return slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined;
}

/**
 * The element that really takes focus for a trigger: the trigger itself when it is focusable, or the first
 * focusable element in its open shadow root (for example the native button of a baroni-button) or children.
 */
export function focusTarget(el: HTMLElement | undefined): HTMLElement | null {
  if (!el) return null;
  if (el.matches(FOCUSABLE)) return el;
  return el.shadowRoot?.querySelector<HTMLElement>(FOCUSABLE) ?? el.querySelector<HTMLElement>(FOCUSABLE) ?? el;
}

/** Waits until a Baroni trigger has rendered its native control. */
export async function settled(el: { updateComplete?: Promise<unknown> } | undefined): Promise<void> {
  await Promise.resolve();
  if (el?.updateComplete) await el.updateComplete;
}
