// Generated from @caustic-ui/ir — do not edit by hand.
import type { FrameArchetype } from '../types.ts';

export const archetype: FrameArchetype = {
  unit: 'frame',
  id: 'contextual-product-shell',
  name: 'Contextual Product Shell',
  family: 'navigation-frame',
  secondaryFamilies: ['authoring'],
  summary:
    'A top bar over three panes that touch: places at the start, the open work stage in the middle, and details of the selection at the end.',
  bestFor:
    'Products people keep open all day: design editors, code review studios, visual builders and consoles.',
  avoid: [
    'A second scrollbar inside a pane that already scrolls',
    'Large controls and wide insets in the inspector, where many values have to fit',
    'Two entries that open the same pane',
  ],
  keywords: [
    'shell',
    'app shell',
    'workbench',
    'workspace',
    'editor',
    'studio',
    'ide',
    'sidebar',
    'inspector',
    'canvas',
    'builder',
  ],
  sampleQueries: [
    'multi-pane code review studio with inspector and sidebar',
    'app shell with a sidebar and a details pane',
  ],
  density: 'compact',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-2', 'TL3-4'],
  mixes: [
    {
      with: 'centered-reading-rail',
      slot: 'inspector-pane',
      relation: 'contains',
      boundary: 'pane-hairline',
      note: 'An agent transcript reads in the inspector while the work stays open on the stage.',
    },
    {
      with: 'recessed-metric-well',
      slot: 'work-stage',
      relation: 'contains',
      boundary: 'space-only',
      gap: 'sections',
      note: 'The stage shows live figures when the person opens the metrics of the workspace.',
    },
  ],
  scrollModel: 'independent-panes',
  layout: {
    kind: 'stack',
    gap: 'none',
    align: 'stretch',
    children: [
      {
        kind: 'row',
        id: 'top-chrome',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'bar',
        border: 'divider-bottom',
        sticky: true,
        gap: 'header-items',
        spread: 'between',
        align: 'center',
        children: [
          {
            kind: 'slot',
            id: 'location',
            role: 'Says which workspace and place is open, and leads back up.',
            emphasis: 'chrome',
            takes: [
              { take: 'component', job: 'show-path' },
              { take: 'component', job: 'pick-one' },
            ],
          },
          {
            kind: 'slot',
            id: 'global-search',
            role: 'Finds anything in the workspace.',
            emphasis: 'chrome',
            takes: [{ take: 'component', job: 'search' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'publish',
            role: 'The one action that sends the whole work out, such as publish or share.',
            emphasis: 'primary',
            takes: [{ take: 'component', job: 'main-action' }],
            optional: true,
          },
        ],
      },
      {
        kind: 'split',
        id: 'panes',
        gap: 'none',
        align: 'stretch',
        tracks: 'var(--cs-shell-sidebar-md) minmax(0, 1fr) var(--cs-shell-inspector)',
        collapseBelow: {
          value: 900,
          unit: 'px',
          reason:
            'Below this viewport width the side panes leave the work stage too narrow to read.',
        },
        whenNarrow: 'close-sides',
        children: [
          {
            kind: 'slot',
            id: 'navigation-pane',
            role: 'The places of the workspace, with the open one marked.',
            emphasis: 'supporting',
            takes: [
              { take: 'component', job: 'go-to-place' },
              { take: 'section', place: 'pane', families: ['navigation-frame', 'collection'] },
            ],
            surface: 'bg-bg',
            rung: 'ghost',
            pad: 'tray',
            border: 'hairline',
            ownScroll: true,
          },
          {
            kind: 'slot',
            id: 'work-stage',
            role: 'The work itself: a canvas, a code change, live figures or a collection.',
            emphasis: 'focal',
            takes: [
              {
                take: 'section',
                place: 'page',
                families: ['collection', 'messaging', 'authoring'],
              },
              {
                take: 'section',
                place: 'page',
                families: [
                  'analytics',
                  'configuration',
                  'ledger',
                  'record-detail',
                  'reading-viewer',
                ],
              },
              { take: 'section', place: 'page' },
            ],
            count: { min: 1, typical: 1, max: 4 },
            whenEmpty: 'message',
            surface: 'bg-bg',
            rung: 'ghost',
            pad: 'card-sm',
            ownScroll: true,
          },
          {
            kind: 'slot',
            id: 'inspector-pane',
            role: 'The properties and history of what is selected on the stage.',
            emphasis: 'supporting',
            takes: [
              { take: 'section', place: 'pane', id: 'borderless-ruled-flow' },
              {
                take: 'section',
                place: 'pane',
                families: ['record-detail', 'review-triage', 'messaging', 'reading-viewer'],
              },
            ],
            optional: true,
            whenEmpty: 'hide',
            surface: 'bg-surface',
            rung: 'soft',
            pad: 'card-sm',
            ownScroll: true,
          },
        ],
      },
    ],
  },
  method: {
    why: 'People move between places and details many times an hour, so both wait at the sides and the work in the middle never has to close.',
    keep: [
      'Each pane is the only thing that scrolls in it',
      'The side panes keep their width and the stage takes what is left',
      'Panes touch, and one hairline marks the edge they share',
      'Place names pair as TL3-2, and inspector values as TL3-4 with tabular numerals',
      'When the stage holds more than one section, page-sections stands between them',
    ],
    vary: [
      {
        what: 'inspector pane',
        options: ['open', 'closed until something is selected', 'left out'],
        when: 'Left out when nothing on the stage can be selected; open from the start when every task ends in a property',
      },
      {
        what: 'inset of the stage',
        options: ['card-sm', 'none'],
        when: 'None when the stage is a canvas or an editor that runs to its own edges',
      },
      {
        what: 'width of the navigation pane',
        options: ['shell-sidebar-md', 'shell-sidebar-sm'],
        when: 'The narrow one when every place name is one short word',
      },
    ],
    cases: {
      few: 'With one or two places, leave the navigation pane out and let the top bar name them.',
      many: 'Places stand in named groups. A group of more than five may fold; five or fewer always stay open.',
      'long-text':
        'Place names and the path end in an ellipsis and show in full on hover. A pane never grows to fit a name.',
      empty:
        'The stage says what to open or make first. The inspector stays closed until there is something to inspect.',
      narrow:
        'Below the shell breakpoint only the stage stays. The places open over it from the top bar, and the inspector opens over it from the selection.',
    },
  },
};
