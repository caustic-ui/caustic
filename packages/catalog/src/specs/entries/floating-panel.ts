import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'floating-panel',
  intent:
    'Float a non-modal inspector, tool palette or property panel over a canvas without blocking interaction underneath.',
  keywords: [
    'floating panel',
    'non-modal',
    'inspector',
    'tool palette',
    'hud',
    'draggable panel',
    'overlay panel',
  ],
  pairs: ['button', 'icon-button', 'switch', 'slider', 'input'],
  consider: [
    {
      id: 'dialog',
      when: 'the user must answer a blocking decision or form before continuing',
    },
    {
      id: 'sheet',
      when: 'an edge-attached modal drawer with a scrim is needed',
    },
    {
      id: 'side-panel',
      when: 'the panel stays docked inside the layout flow instead of floating over the canvas',
    },
    {
      id: 'popover',
      when: 'a compact surface should anchor to a single trigger control',
    },
  ],
  guidance: [
    'FloatingPanel is strictly non-modal: no backdrop scrim, no focus trap, and the page stays interactive.',
    'Keep body controls compact and pass collapsible when users need to tuck the panel into a header bar.',
    'Use container to bound a floating panel inside a specific canvas or workspace pane.',
  ],
  category: 'overlay',
  labelRequired: true,
  props: {
    open: 'Controlled open state.',
    defaultOpen: 'Uncontrolled initial open state (default true).',
    title: 'Accessible heading rendered in the header.',
    description: 'Optional supporting text under the title.',
    icon: 'Optional leading icon in the header.',
    actions: 'Extra header controls placed before collapse and close buttons.',
    footer: 'Optional footer band, hidden while collapsed.',
    collapsed: 'Controlled collapsed state (shows only the header bar).',
    defaultCollapsed: 'Uncontrolled initial collapsed state.',
    collapsible: 'Show the collapse/expand button in the header.',
    showClose: 'Show the close button in the header (default true).',
    closeLabel: 'aria-label of the close button (default "Close").',
    collapseLabel: 'aria-label of the collapse button (default "Collapse").',
    expandLabel: 'aria-label of the expand button (default "Expand").',
    onEscape:
      'Escape key action while focus is inside the panel: close (default), collapse, or none.',
    draggable: 'Allow dragging the panel by its header with pointer capture.',
    position: 'Controlled top-left coordinates { x, y } in pixels (overrides dock).',
    defaultPosition: 'Uncontrolled initial coordinates { x, y } in pixels (overrides dock).',
    dock: 'Corner anchor when position is unset: top-left, top-right (default), bottom-left, bottom-right, or none.',
    container: 'Optional container element to portal and scope absolute positioning within.',
    inline:
      'Render in place without portal or fixed positioning (docs, previews, embedded layouts).',
    initialFocus: 'Optional element ref focused when the panel opens.',
    returnFocus:
      'Restore focus on Escape or close when focus is inside the panel: true (default), false, or a target RefObject.',
    size: 'Panel width step: sm 280, md 320 (default), lg 380.',
    radius: 'Surface corner radius (default md).',
    shadow: 'Elevation shadow (default lg).',
    children: 'Body content, hidden while collapsed.',
  },
  events: {
    onOpenChange: 'Fires when the close button or Escape closes the panel.',
    onCollapsedChange:
      'Fires when the collapse toggle or Escape (onEscape="collapse") changes collapsed state.',
    onPositionChange: 'Fires with { x, y } coordinates while dragging a draggable panel.',
  },
  variants: {
    size: 'Width step: sm 280 (popover-md), md 320 (dialog-sm), lg 380 (sheet-md).',
    radius: 'Block radius token; default md.',
    shadow: 'Elevation shadow token; default lg.',
  },
  docs: {
    keyboard: {
      Escape: 'closes or collapses the panel per onEscape when focus is inside',
    },
    pointer: [
      'dragging the header moves the panel when draggable is true',
      'clicking outside leaves the panel open and interacts directly with the canvas underneath',
    ],
    a11yNotes: [
      'Renders role="dialog" with aria-modal="false" and aria-labelledby pointing to the header title.',
      'Never traps focus or sets inert on the surrounding page.',
      'Returns focus to the opener (or returnFocus ref) when closed via Escape or close button while focus is inside.',
    ],
  },
});
