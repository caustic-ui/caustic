import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'resizable-split',
  intent:
    'Split a workspace into two user-resizable panels with pointer dragging, keyboard arrow stepping, double-click reset and optional persistence.',
  keywords: ['split pane', 'draggable divider', 'splitter', 'resizable panels', 'workspace split'],
  pairs: ['card', 'scroll-area', 'resize-handle', 'side-panel'],
  consider: [
    {
      id: 'split-layout',
      when: 'the two columns have fixed responsive proportions and should not be dragged by the user',
    },
    {
      id: 'side-panel',
      when: 'a single collapsible side region needs a built-in header, shortcut and complementary landmark',
    },
  ],
  guidance: [
    'Give vertical splits an explicit height on the container or parent flex region so both rows share bounded space.',
    'Enable collapsible when the primary panel can tuck completely away and let the secondary panel fill the full width.',
    'Pass storageKey only for uncontrolled splits that should remember the user ratio across reloads.',
  ],
  category: 'structure',
  props: {
    direction:
      'Split axis: horizontal (default, left and right columns) or vertical (top and bottom rows).',
    ratio: 'Controlled primary panel ratio between 0 and 1.',
    defaultRatio:
      'Initial uncontrolled primary panel ratio (0 to 1, default 0.4) and the double-click reset target.',
    minRatio: 'Lowest allowed primary panel ratio (default 0.2).',
    maxRatio: 'Highest allowed primary panel ratio (default 0.8).',
    collapsible: 'Allow collapsing the primary panel to 0 when dragged or stepped below minRatio.',
    storageKey:
      'Optional localStorage key used on the client to persist and restore the uncontrolled split ratio.',
    stackBelow:
      'Breakpoint below which horizontal panels stack into one column and hide the handle: sm (640px), md (900px, default) or none.',
    gap: 'Gap around the divider on the canonical spacing ladder: none (default), sm (8px) or md (12px).',
    handleLabel: 'Accessible label for the separator handle. Defaults to "Resize panels".',
    children: 'ResizableSplitPrimary and ResizableSplitSecondary slots.',
  },
  events: {
    onRatioChange:
      'Fires with the clamped ratio (0 to 1) whenever the user resizes or resets the split.',
  },
  variants: {
    direction: 'Orients the split tracks and separator horizontally or vertically.',
    stackBelow: 'Responsive breakpoint at which horizontal panels sit side by side.',
    gap: 'Space between each panel and the resize handle.',
    collapsed: 'Hides and disables pointer events on a collapsed primary panel.',
  },
  docs: {
    keyboard: {
      'ArrowRight / ArrowDown': 'increase primary panel ratio by 2% (horizontal / vertical)',
      'ArrowLeft / ArrowUp': 'decrease primary panel ratio by 2% (horizontal / vertical)',
      'Shift+Arrow': 'adjust primary panel ratio by 10%',
      Home: 'jump to minRatio (or collapse to 0 when collapsible is true)',
      End: 'jump to maxRatio',
      Escape: 'cancel an active pointer drag and restore the ratio from drag start',
    },
    pointer: [
      'drag the ResizeHandle along the split axis to resize panels smoothly',
      'double-click the handle to reset the split to defaultRatio',
      'when collapsible is true, dragging past half of minRatio snaps the primary panel closed',
    ],
    a11yNotes: [
      'Composes ResizeHandle as a focusable role="separator" wired via aria-controls to ResizableSplitPrimary with percentage aria-valuetext.',
      'When collapsed, ResizableSplitPrimary receives inert so keyboard focus skips hidden controls inside it.',
      'Supply a localized handleLabel when the application is translated.',
    ],
  },
});
