const FOCUSABLE_SELECTOR =
  ':is(a[href], area[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex], [contenteditable="true"]):not([tabindex^="-"])';

/** The elements inside root that Tab can reach, in document order. */
export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.closest('[hidden], [inert]'),
  );
}

/**
 * Focuses the element and tells whether it took the focus (a hidden or disabled one does not). A group that hands the
 * focus on to an item inside it, as a tab list does to its selected tab, took it too.
 */
export function takesFocus(el: HTMLElement): boolean {
  const before = document.activeElement;
  el.focus();
  const now = document.activeElement;
  return now === el || (now !== before && el.contains(now));
}
