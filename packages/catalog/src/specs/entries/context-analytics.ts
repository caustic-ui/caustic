import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'context-analytics',
  intent:
    'Show how much of the model context window a session uses, per round and by what fills it.',
  keywords: [
    'token usage',
    'context window',
    'token budget',
    'usage chart',
    'quota',
    'context breakdown',
  ],
  pairs: ['composer', 'popover', 'card'],
  consider: [{ id: 'progress', when: 'a single bar of how full the window is will do' }],
  guidance: [
    'It has no surface of its own; place it in a Card, a popover or a panel section.',
    'The chart always has 12 round columns; pad earlier sessions with empty rounds.',
  ],
  category: 'agent',
  labelRequired: true,
  parts: {
    ContextAnalyticsSegment: 'One share of the context, coloured by its series.',
  },
  props: {
    variant:
      'The round columns. soft (default) = the track; outline = a 1px border hairline, no fill; ghost = no column, only the output share. The selected ring replaces the hairline.',
    radius: 'Corner radius of the round columns (the output share inherits it). Default sm.',
    size: 'Rounds height and composition bar: xs 48 / 6px, sm 64 / 8px, md 80 (size-rounds-h) / 10px, lg 80 / 12px (the scale has no taller rounds step). Type and legend stay.',
    rounds:
      'Per round: share of the window used (0–100) and the part of it that was output (0–100 of the window; drawn as a share of the column). Fixed 12 columns; missing rounds render as the 4% stub.',
    selectedRound: 'Index of the selected round (ring). Controlled.',
    defaultSelectedRound: 'Uncontrolled initial selection.',
    segments:
      'Composition, in percent of the window. A trailing Free segment is added automatically.',
    series:
      'Segment / legend item series colour (fixture convention: applied to the first segment and legend item).',
    selected:
      'Round prop (fixture convention: applied to the first round). A 2px ring in ink (surface.inverse) outside a 1px surface gap; the column fill is data and does not invert. Focus draws the focus band on the column; on the selected round the band is twice as wide and takes the place of the ink ring.',
    summary: 'Left summary text.',
    roundsLabel:
      'aria-label of the rounds group. Pass the translated name; the English default is kept for existing callers.',
    roundLabel:
      'aria-label of one selectable round from its 1-based number and share. Default: (n, p) => `Round ${n}, ${p}% of window`.',
    freeLabel: 'Label of the trailing Free segment (legend and composition name).',
    share: 'Right summary text.',
  },
  events: {
    onSelectedRoundChange: 'a round column is chosen by pointer or keyboard',
  },
  variants: {
    radius:
      'Corner radius of the round columns (BlockRadius: a container takes no full). The output share inherits it. Default sm, so the squircle corner reads.',
  },
  docs: {
    keyboard: {
      Tab: 'moves to the selected round, then out; rounds are a roving group',
      ArrowLeft: 'selects the previous round with data',
      ArrowRight: 'selects the next round with data',
      Home: 'selects the first round',
      End: 'selects the last round with data',
    },
    pointer: [
      'pressing a round selects it; the caller updates summary and share',
      'rounds without data are not selectable',
    ],
    a11yNotes: [
      'The summary row and the legend state the numbers in text; the bars are not the only carrier. The composition bar has role="img" with a label listing each part and its share.',
      'Each selectable round is a button (visually the column) with an aria-label "Round N, X% of window" and aria-pressed; stubs are aria-hidden. The 24px minimum hit is met by padding the button, not by the column box.',
      'Series are told apart by the legend text, not by colour alone. Category tokens must reach 3:1 against surface and bg (non-text).',
      'Data marks use the category family only (category-blue for the output share and the scene series, fill.pressed for the column and Free); no status tone is used for data, and no accent.',
    ],
  },
});
