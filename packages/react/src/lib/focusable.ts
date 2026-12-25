const FOCUSABLE_SELECTOR =
  'a[href], area[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** The elements inside root that Tab can reach, in document order. */
export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.closest('[hidden], [inert]'),
  );
}

/** Focuses the element and tells whether it took the focus (a hidden or disabled one does not). */
export function takesFocus(el: HTMLElement): boolean {
  el.focus();
  return document.activeElement === el;
}
