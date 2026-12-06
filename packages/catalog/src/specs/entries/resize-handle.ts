import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'resize-handle',
  intent: 'A draggable, keyboard-operable divider that sets the size of the panel next to it.',
  keywords: ['splitter', 'gutter', 'sash', 'pane resizer', 'drag handle', 'split view'],
  pairs: ['side-panel'],
  consider: [
    { id: 'separator', when: 'the line only divides and is never dragged' },
    { id: 'side-panel', when: 'you need a whole resizable panel; it already includes the handle' },
  ],
  guidance: [
    'You position it on the panel edge; it only sets the size, cursor, hit strip and line.',
    'Give it a label naming the panel it resizes, and a resetValue for double-click reset.',
  ],
  category: 'structure',
  labelRequired: true,
  props: {
    value: 'Controlled size in px.',
    defaultValue: 'Uncontrolled initial size in px. Defaults to min when omitted.',
    min: 'Lowest allowed size in px (aria-valuemin).',
    max: 'Highest allowed size in px (aria-valuemax).',
    step: 'Arrow-key step in px.',
    largeStep: 'Step in px when Shift is held with an arrow key.',
    resetValue: 'Size to return to on double-click. When omitted, double-click does nothing.',
    reverse:
      'The panel grows toward the handle instead of away from it, so the direction flips: for a right-hand panel (handle on its left edge) dragging or pressing left grows it. Vertical: ArrowLeft / drag left grows. Horizontal: ArrowUp / drag up grows.',
    label:
      'Accessible name (aria-label), for example "Navigation panel width". Required, and supplied by the app so it can be translated.',
    formatValueText:
      'Builds aria-valuetext from the size (for example the size followed by a translated unit). When not supplied, no aria-valuetext is emitted and aria-valuenow alone describes the value; the component owns no built-in text.',
    controls: 'id of the panel being resized (aria-controls).',
    disabled: 'Not focusable, no pointer or key response, aria-disabled="true".',
  },
  events: {
    onValueChange:
      'a drag step, an arrow / Home / End key or a double-click changes the size. The payload is the new clamped, rounded size in px. It is not fired when the size does not change.',
    onResizeStart: 'a pointer drag begins; the payload is the size at that moment',
    onResizeEnd:
      'a pointer drag ends or is cancelled; the payload is the final size (the start size when cancelled)',
  },
  variants: {
    orientation:
      'Orientation of the bar itself (the aria-orientation value). vertical: a vertical bar that resizes a width. horizontal: a horizontal bar that resizes a height.',
  },
  docs: {
    keyboard: {
      ArrowRight: 'vertical: grow by step (shrink when reverse)',
      ArrowLeft: 'vertical: shrink by step (grow when reverse)',
      ArrowDown: 'horizontal: grow by step (shrink when reverse)',
      ArrowUp: 'horizontal: shrink by step (grow when reverse)',
      'Shift+Arrow': 'the same, by largeStep',
      Home: 'set to min',
      End: 'set to max',
    },
    pointer: [
      'pressing the primary button starts a drag with pointer capture; the size follows the pointer as start size plus the pointer travel along the axis (sign flipped by reverse), clamped to min and max',
      'releasing ends the drag; a cancelled drag (pointercancel, Escape) restores the start size',
      'double-click sets resetValue when given',
      'non-primary buttons do nothing; text selection is suppressed while dragging',
      'the line transition uses duration-quick; reduced motion shows it without fading',
    ],
    a11yNotes: [
      "Follows the WAI-ARIA window splitter pattern: a focusable separator whose aria-valuenow is the controlled size, with aria-valuemin / aria-valuemax and aria-controls pointing at the panel. Studio needs no collapse-on-Enter on the handle; collapse is the panel's job.",
      'Dragging has two non-drag alternatives (WCAG 2.5.7): the arrow, Home and End keys, and double-click reset.',
      'The hit strip is 8px thick, below the 24px target. The keyboard alternative and the fact that the strip is a long edge target are the argument for the exception; see the open question.',
      'aria-valuetext is emitted only when the app supplies formatValueText (so any unit text is translated by the app); otherwise aria-valuenow alone carries the value and the component owns no built-in text.',
    ],
  },
});
