/** Animations of motion.css that can play on one element. */
export type AnimationName =
  | 'fade' | 'rise' | 'drop' | 'from-start' | 'from-end' | 'scale' | 'pop'
  | 'fade-out' | 'sink-out' | 'scale-out'
  | 'pulse' | 'bounce' | 'shake';

const WAITING = '[data-animate-when="visible"]:not([data-animate-state])';

/**
 * Plays an animation of motion.css on an element now, and resolves when it ends (at once with reduced motion).
 * After an exit (`fade-out`, `sink-out`, `scale-out`) the element stays hidden: remove it, or play an entrance.
 *
 * @example await animate(card, 'scale-out'); card.remove();
 */
export async function animate(element: HTMLElement, name: AnimationName): Promise<void> {
  // From here on the element is driven by this call, not by scrolling.
  element.removeAttribute('data-animate-when');
  element.removeAttribute('data-animate-state');
  // Style has to be computed without the animation for the same name to play again.
  element.setAttribute('data-animate', 'none');
  void getComputedStyle(element).animationName;
  element.setAttribute('data-animate', name);

  const run = element.getAnimations().find((a) => (a as CSSAnimation).animationName === `baroni-${name}`);
  try {
    await run?.finished;
  } catch {
    return; // replaced by another animation, or the element left the page
  }
  // Done: an entrance must not play again if the element is hidden and shown later.
  if (!name.endsWith('-out') && element.getAttribute('data-animate') === name) element.setAttribute('data-animate', 'none');
}

/**
 * Makes elements with `data-animate-when="visible"` play their animation the first time they scroll into view.
 * Call it once per page; elements added later are included. Returns a function that stops it and shows
 * everything that was still waiting.
 */
export function revealOnScroll(root: Document | HTMLElement = document): () => void {
  const waiting = new Set<Element>();
  const reveal = (element: Element) => {
    viewport.unobserve(element);
    waiting.delete(element);
    if (element.hasAttribute('data-animate-state')) element.setAttribute('data-animate-state', 'visible');
  };
  const viewport = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) reveal(target);
  });
  const collect = () => {
    // Elements that left the page before they were seen.
    for (const element of waiting) {
      if (element.isConnected) continue;
      viewport.unobserve(element);
      waiting.delete(element);
      element.removeAttribute('data-animate-state'); // so it is found again if it comes back
    }
    for (const element of root.querySelectorAll(WAITING)) {
      element.setAttribute('data-animate-state', 'waiting');
      waiting.add(element);
      viewport.observe(element);
    }
  };
  const added = new MutationObserver(collect);
  added.observe(root, { childList: true, subtree: true, attributeFilter: ['data-animate-when'] });
  collect();

  return () => {
    added.disconnect();
    viewport.disconnect();
    for (const element of waiting) element.removeAttribute('data-animate-state');
    waiting.clear();
  };
}
