let automatic = false;

/**
 * Says that the focus is about to move on its own, because a layer opens or closes. Call it in the handler that runs just
 * before the move; it holds until the running code ends. A Tooltip does not open for such a focus: nobody pointed at its
 * trigger, and the bubble would cover the title of the layer.
 */
export function markAutomaticFocus(): void {
  automatic = true;
  queueMicrotask(() => {
    automatic = false;
  });
}

/** Whether the focus that moves now moves on its own (markAutomaticFocus). */
export function isAutomaticFocus(): boolean {
  return automatic;
}
